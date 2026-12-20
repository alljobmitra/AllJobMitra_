import { z } from "zod";

const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[0-9]/, "Include a number")
  .regex(/[^A-Za-z0-9]/, "Include a symbol");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email("Enter a valid email address").trim().toLowerCase(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number"),
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(["CUSTOMER", "WORKER", "JOB_SEEKER", "EMPLOYER"]),
    termsAccepted: z.literal(true, { error: "You must accept the terms" }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().default(false),
});

export const otpSchema = z.object({ otp: z.string().regex(/^\d{6}$/) });
export const forgotPasswordSchema = z.object({ email: z.email().trim().toLowerCase() });
export const resetPasswordSchema = z
  .object({ token: z.string().min(32), password: passwordSchema, confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export const updatePasswordSchema = z
  .object({ currentPassword: z.string().min(1), newPassword: passwordSchema, confirmPassword: z.string() })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
