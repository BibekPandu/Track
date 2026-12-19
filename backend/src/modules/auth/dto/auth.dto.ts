import { Transform, type TransformFnParams } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { normalizePhone } from '../../../common/phone.js';

const toEmail = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;
const toPhone = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? (normalizePhone(value) ?? value) : value;
const PHONE_PATTERN = /^\+9779[678]\d{8}$/;
const PHONE_MESSAGE = 'phone must be a valid Nepali mobile number';

export class PhoneDto {
  @Transform(toPhone)
  @Matches(PHONE_PATTERN, { message: PHONE_MESSAGE })
  phone: string;
}

/** Exactly one of `email` or `phone` (the service rejects both together). */
export class IdentifierDto {
  @Transform(toEmail)
  @ValidateIf((o: IdentifierDto) => o.phone === undefined || o.email !== undefined)
  @IsEmail({}, { message: 'email must be a valid email address' })
  @MaxLength(254)
  email?: string;

  @Transform(toPhone)
  @ValidateIf((o: IdentifierDto) => o.phone !== undefined)
  @Matches(PHONE_PATTERN, { message: PHONE_MESSAGE })
  phone?: string;
}

export class LoginDto extends IdentifierDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  password: string;

  @ValidateIf((o: LoginDto) => o.deviceName !== undefined)
  @IsString()
  @MaxLength(100)
  deviceName?: string;
}

export class VerifySignupOtpDto extends PhoneDto {
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code: string;
}

export class CompleteSignupDto {
  @IsString()
  @IsNotEmpty()
  signupToken: string;

  @Transform(({ value }: TransformFnParams): unknown => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(256)
  password: string;

  @ValidateIf((o: CompleteSignupDto) => o.deviceName !== undefined)
  @IsString()
  @MaxLength(100)
  deviceName?: string;
}

export class VerifyResetOtpDto extends IdentifierDto {
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  resetToken: string;

  @IsString()
  @MaxLength(256)
  password: string;
}

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  currentPassword: string;

  @IsString()
  @MaxLength(256)
  newPassword: string;
}
