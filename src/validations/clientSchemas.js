import { z } from 'zod';

export const addClientSchema = z.object({
  clientName: z.string().trim().min(2, 'Client name is required'),
  organization: z.string().trim().min(2, 'Organization is required'),
  projectName: z.string().trim().min(2, 'Project name is required'),
  budget: z.string().trim().min(1, 'Budget is required'),
  deadline: z.string().trim().min(1, 'Deadline is required'),
  description: z.string().trim().min(5, 'Project description is required'),
  status: z.enum(['Active', 'Pending']).default('Pending'),
});
