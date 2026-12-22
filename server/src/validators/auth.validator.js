import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name cannot exceed 50 characters"),

    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email("Invalid email address")),

    password: z
        .string()
        .min(15, "Password must contain at least 15 characters")
        .max(128, "Password cannot exceed 128 characters"),

});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email("Invalid email address")),

    password: z
        .string()
        .min(1, "Password is required")
        .max(128, "Password cannot exceed 128 characters"),
});