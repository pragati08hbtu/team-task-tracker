import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(['ADMIN', 'MANAGER', 'MEMBER']).optional(),
});
