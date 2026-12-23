import { z } from 'zod';

export const addRoleSchema = z.object({
  roleType: z.enum(['lead', 'developer']),
  status: z.enum(['Available', 'Active', 'Busy']).default('Available'),
  name: z.string().trim().min(2, 'Full name is required'),
  designation: z.string().trim().min(2, 'Designation / title is required'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z.string().trim().optional().default(''),
  experience: z.string().trim().optional().default(''),
  skills: z.string().trim().optional().default(''),
});
