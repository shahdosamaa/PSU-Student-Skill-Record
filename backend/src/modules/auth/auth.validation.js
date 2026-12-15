import { z } from "zod";

// Registration validation
export const registerSchema = z.object({
    fullName: z.string()
        .trim()
        .min(3, "Full name must be at least 3 characters")
        .max(100, "Full name cannot exceed 100 characters"),

    email: z.string()
        .trim()
        .email("Please enter a valid email")
        .max(255, "Email cannot exceed 255 characters")
        .transform((email) => email.toLowerCase()),
    password: z.string()
    .min(8, "Password must be at least 8 characters")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password cannot exceed 72 bytes"
    )
});

// Login validation
export const loginSchema = z.object({
    email: z.string()
        .trim()
        .email("Please enter a valid email")
        .transform((email) => email.toLowerCase()),

    password: z.string()
        .min(1, "Password is required")
});