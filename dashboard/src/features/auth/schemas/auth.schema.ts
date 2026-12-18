import { z } from "zod";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .regex(EMAIL_PATTERN, "Enter a valid email address.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(1, "New password is required."),
    confirmation: z.string().min(1, "Please confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    path: ["confirmation"],
    message: "The two new passwords do not match.",
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const requestResetCodeSchema = z.object({
  email: emailSchema,
});

export type RequestResetCodeValues = z.infer<typeof requestResetCodeSchema>;

export const verifyResetCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Code is required.")
    .regex(/^\d{6}$/, "Enter the 6-digit code."),
});

export type VerifyResetCodeValues = z.infer<typeof verifyResetCodeSchema>;

/** Password complexity (length, letter, digit) is enforced by the server. */
export const resetPasswordSchema = z
  .object({
    password: z.string().min(1, "New password is required."),
    confirmation: z.string().min(1, "Please confirm your new password."),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ["confirmation"],
    message: "The two passwords do not match.",
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
