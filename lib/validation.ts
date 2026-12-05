import { z } from 'zod';
export const registerSchema = z.object({ name: z.string().trim().min(2).max(80), username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers, and underscores only.').transform(v => v.toLowerCase()), email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), password: z.string().min(10).max(128).regex(/[a-z]/, 'Include a lowercase letter.').regex(/[A-Z]/, 'Include an uppercase letter.').regex(/[0-9]/, 'Include a number.'), terms: z.literal(true) });
export const loginSchema = z.object({ email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), password: z.string().min(1).max(128) });
export const emailSchema = z.object({ email: z.string().trim().email().max(254).transform(v => v.toLowerCase()) });
export const resetSchema = z.object({ token: z.string().min(32).max(100), password: z.string().min(10).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/) });
