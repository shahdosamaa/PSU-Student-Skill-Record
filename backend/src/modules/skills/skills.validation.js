
import { z } from "zod";

// Skill ID validation
export const skillIdSchema = z.object({
  id: z.string().uuid("Invalid skill ID"),
});

// Create skill validation (ADMIN)
export const createSkillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Skill name must be at least 2 characters")
    .max(100, "Skill name cannot exceed 100 characters"),

  type: z.enum(["TECHNICAL", "SOFT"]),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .nullable(),
});

// Update skill validation (ADMIN)
export const updateSkillSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    type: z.enum(["TECHNICAL", "SOFT"]).optional(),

    description: z
      .string()
      .trim()
      .max(1000)
      .optional()
      .nullable(),

    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// Update student's skills validation
export const updateMySkillsSchema = z.object({
  skillIds: z
    .array(z.string().uuid("Invalid skill ID"))
    .max(100, "You cannot select more than 100 skills")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Duplicate skill IDs are not allowed",
    }),
});
