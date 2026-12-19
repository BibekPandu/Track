import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class OverviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async counts() {
    const [staff, customers, activeSessions] = await this.prisma.$transaction([
      this.prisma.user.count({ where: { isActive: true, role: { key: { not: 'CUSTOMER' } } } }),
      this.prisma.user.count({ where: { isActive: true, role: { key: 'CUSTOMER' } } }),
      this.prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: new Date() } } }),
    ]);
    return { staff, customers, activeSessions };
  }
}
