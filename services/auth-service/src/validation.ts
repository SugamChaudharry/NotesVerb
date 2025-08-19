import { z } from 'zod'
export const registerSchema = z.object({
  email: z.email("Invalid Email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must be at most 64 characters")
})

export const loginSchema = z.object({
  email: z.email("Invalid Email"),
  password: z
    .string()
})
export const refreshTokenSchema = z.object({
  refreshToken: z.string(
    'Refresh token is required'
  ),
});

