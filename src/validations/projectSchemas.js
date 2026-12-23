import { z } from 'zod';

export const assignProjectSchema = z
  .object({
    projectId: z.string().trim().min(1, 'Select a project'),
    teamLead: z.string().trim().min(1, 'Select a team lead'),
    teamMembers: z.array(z.string()).min(1, 'Select at least one developer'),
    startDate: z.string().trim().min(1, 'Start date is required'),
    endDate: z.string().trim().min(1, 'End date is required'),
    note: z.string().trim().max(500, 'Note must be 500 characters or fewer').optional().default(''),
  })
  .refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

export const addProjectSchema = z.object({
  name: z.string().trim().min(2, 'Project name is required'),
  client: z.string().trim().min(2, 'Organization / client is required'),
  contact: z.string().trim().optional().default(''),
  budget: z.string().trim().min(1, 'Budget is required'),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
  deadline: z.string().trim().min(1, 'Deadline is required'),
  description: z.string().trim().min(5, 'Add a brief description'),
});

export const projectRegistrationSchema = z.object({
  username: z.string().trim().min(2, 'Username is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .max(20, 'Phone number is too long')
    .refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter a valid phone number'),
  budget: z
    .string()
    .trim()
    .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, 'Enter a budget greater than zero'),
  projectName: z.string().trim().min(2, 'Project name is required'),
  description: z.string().trim().min(5, 'Add a brief project description'),
  note: z.string().trim().max(1000, 'Note must be 1000 characters or fewer').optional().default(''),
});
