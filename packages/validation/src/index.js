import { z } from 'zod';

export const registerSchema = z.object({
    email: z.string().trim().toLowerCase().email().max(255),
    name: z.string().trim().min(1).max(100),
    password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
});

export const updateUserSchema = z.object({
    name: z.string().trim().min(1).max(100),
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
