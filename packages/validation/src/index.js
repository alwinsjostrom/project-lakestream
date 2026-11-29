import { z } from 'zod';

export const registerSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email({ error: 'Invalid email address' })
        .max(255, { error: 'Max 255 characters' }),
    name: z
        .string()
        .trim()
        .min(1, { error: 'Name is required' })
        .max(100, { error: 'Max 100 characters' }),
    password: z
        .string()
        .min(8, { error: 'At least 8 characters' })
        .max(128, { error: 'Max 128 characters' }),
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email({ error: 'Invalid email address' }),
    password: z.string().min(1, { error: 'Password is required' }),
});

export const updateUserSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, { error: 'Name is required' })
        .max(100, { error: 'Max 100 characters' }),
});

// Converts a Zod error into { field: first message }, e.g. { email: 'Invalid email address' }
export function fieldErrors(error) {
    const result = {};

    for (const issue of error.issues) {
        const key = issue.path[0] ?? 'form';
        if (!result[key]) result[key] = issue.message;
    }

    return result;
}
