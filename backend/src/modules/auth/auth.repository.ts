import { Injectable } from '@nestjs/common';
import { ApiException } from '../../common/errors/api-exception.js';
import type { OtpPurpose, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const withRole = { role: { select: { key: true, permissions: true } } } as const;
export type UserWithRole = Prisma.UserGetPayload<{ include: typeof withRole }>;

/** All queries for users, sessions and one-time codes used by the auth feature. */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  // --- users ---

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email }, include: withRole });
  }

  findUserByPhone(phone: string) {
    return this.prisma.user.findUnique({ where: { phone }, include: withRole });
  }

  findUserById(id: string) {
    return this.prisma.user.findUnique({ where: { id }, include: withRole });
  }

  async recordFailedLogin(userId: string, threshold: number, lockMinutes: number): Promise<void> {
    const { failedLoginAttempts } = await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: { increment: 1 } },
      select: { failedLoginAttempts: true },
    });
    if (failedLoginAttempts >= threshold) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { failedLoginAttempts: 0, lockUntil: new Date(Date.now() + lockMinutes * 60_000) },
      });
    }
  }

  async clearFailedLogins(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: 0, lockUntil: null },
    });
  }

  /** Sets a new password, invalidates every access token and revokes every session. */
  async changePassword(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.$transaction((tx) => this.setPassword(tx, userId, passwordHash));
  }

  private async setPassword(tx: Prisma.TransactionClient, userId: string, passwordHash: string) {
    await tx.user.update({
      where: { id: userId },
      data: { passwordHash, tokenVersion: { increment: 1 }, failedLoginAttempts: 0, lockUntil: null },
    });
    await tx.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  async createCustomerFromOtp(otpId: string, name: string, passwordHash: string): Promise<UserWithRole> {
    return this.prisma.$transaction(async (tx) => {
      const otp = await this.consumeOtp(tx, otpId, 'SIGNUP');
      if (await tx.user.findUnique({ where: { phone: otp.target }, select: { id: true } })) {
        throw new ApiException('PHONE_ALREADY_REGISTERED');
      }
      return tx.user.create({
        data: {
          phone: otp.target,
          name,
          passwordHash,
          phoneVerifiedAt: new Date(),
          role: { connect: { key: 'CUSTOMER' } },
        },
        include: withRole,
      });
    });
  }

  async resetPasswordFromOtp(otpId: string, passwordHash: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const otp = await this.consumeOtp(tx, otpId, 'RESET_PASSWORD');
      if (!otp.userId) throw new ApiException('OTP_INVALID');
      await this.setPassword(tx, otp.userId, passwordHash);
    });
  }

  // --- sessions ---

  async createSession(
    data: {
      id: string;
      userId: string;
      refreshHash: string;
      expiresAt: Date;
      ip?: string;
      userAgent?: string;
      deviceName?: string;
    },
    maxSessions: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.session.create({ data });
      const surplus = await tx.session.findMany({
        where: { userId: data.userId, revokedAt: null, expiresAt: { gt: new Date() } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: maxSessions,
        select: { id: true },
      });
      if (surplus.length > 0) {
        await tx.session.updateMany({
          where: { id: { in: surplus.map((s) => s.id) } },
          data: { revokedAt: new Date() },
        });
      }
    });
  }

  findSession(id: string) {
    return this.prisma.session.findUnique({
      where: { id },
      include: { user: { include: withRole } },
    });
  }

  /** Replaces the refresh token only if it is still the current one. */
  async rotateSession(id: string, oldHash: string, newHash: string, expiresAt: Date): Promise<boolean> {
    const now = new Date();
    const { count } = await this.prisma.session.updateMany({
      where: { id, refreshHash: oldHash, revokedAt: null },
      data: { refreshHash: newHash, prevRefreshHash: oldHash, rotatedAt: now, lastUsedAt: now, expiresAt },
    });
    return count === 1;
  }

  async revokeSession(id: string): Promise<void> {
    await this.prisma.session.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } }),
      this.prisma.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
  }

  // --- one-time codes ---

  /**
   * Creates a code row after checking cooldown and daily limits. The advisory lock makes
   * concurrent requests for the same target wait, so they cannot all pass the checks.
   */
  async createOtp(
    data: { target: string; purpose: OtpPurpose; codeHash: string; userId?: string; ip?: string },
    limits: { ttlSeconds: number; maxAttempts: number; cooldownSeconds: number; perTarget: number; perIp: number },
  ): Promise<string> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`otp:${data.purpose}:${data.target}`}, 0))`;
      const now = Date.now();
      const dayAgo = new Date(now - 86_400_000);
      const latest = await tx.otpRequest.findFirst({
        where: { target: data.target, purpose: data.purpose },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      });
      if (latest && now - latest.createdAt.getTime() < limits.cooldownSeconds * 1000) {
        throw new ApiException('OTP_COOLDOWN');
      }
      const forTarget = await tx.otpRequest.count({
        where: { target: data.target, purpose: data.purpose, createdAt: { gt: dayAgo } },
      });
      if (forTarget >= limits.perTarget) throw new ApiException('OTP_DAILY_LIMIT');
      if (data.ip) {
        const forIp = await tx.otpRequest.count({ where: { ip: data.ip, createdAt: { gt: dayAgo } } });
        if (forIp >= limits.perIp) throw new ApiException('OTP_DAILY_LIMIT');
      }
      // A new code replaces any earlier one for the same target and purpose.
      await tx.otpRequest.updateMany({
        where: { target: data.target, purpose: data.purpose, consumedAt: null },
        data: { consumedAt: new Date(now) },
      });
      const row = await tx.otpRequest.create({
        data: { ...data, maxAttempts: limits.maxAttempts, expiresAt: new Date(now + limits.ttlSeconds * 1000) },
        select: { id: true },
      });
      return row.id;
    });
  }

  findPendingOtp(target: string, purpose: OtpPurpose) {
    return this.prisma.otpRequest.findFirst({
      where: { target, purpose, verifiedAt: null, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Counts one attempt. False when the attempt budget is already spent. */
  async takeOtpAttempt(id: string, maxAttempts: number): Promise<boolean> {
    const { count } = await this.prisma.otpRequest.updateMany({
      where: { id, verifiedAt: null, consumedAt: null, attempts: { lt: maxAttempts } },
      data: { attempts: { increment: 1 } },
    });
    return count === 1;
  }

  async markOtpVerified(id: string): Promise<boolean> {
    const { count } = await this.prisma.otpRequest.updateMany({
      where: { id, verifiedAt: null, consumedAt: null },
      data: { verifiedAt: new Date() },
    });
    return count === 1;
  }

  private async consumeOtp(tx: Prisma.TransactionClient, id: string, purpose: OtpPurpose) {
    const { count } = await tx.otpRequest.updateMany({
      where: { id, purpose, verifiedAt: { not: null }, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    if (count !== 1) throw new ApiException('OTP_ALREADY_USED');
    return tx.otpRequest.findUniqueOrThrow({ where: { id } });
  }
}
