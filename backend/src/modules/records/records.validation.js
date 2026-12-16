
import { z } from "zod";

// Validate date format and actual calendar date (YYYY-MM-DD)
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Invalid date");

// Validate evidence links
const recordLinkSchema = z.object({
  title: z
    .string()
    .trim()
    .max(150, "Link title cannot exceed 150 characters")
    .optional(),

  url: z
    .string()
    .trim()
    .url("Please provide a valid evidence URL"),
});

// Base record fields
const recordBaseSchema = z.object({
  categoryId: z.string().uuid("Invalid category ID"),

  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(150, "Title cannot exceed 150 characters"),

  organization: z
    .string()
    .trim()
    .max(150, "Organization cannot exceed 150 characters")
    .optional(),

  description: z.string().trim().optional(),

  studentRole: z
    .string()
    .trim()
    .max(100, "Student role cannot exceed 100 characters")
    .optional(),

  startDate: dateSchema.optional(),

  completionDate: dateSchema.optional(),

  links: z.array(recordLinkSchema),

  skillIds: z.array(z.string().uuid("Invalid skill ID")),
});

// Validate date order
const validateDateOrder = (data) => {
  return (
    !data.startDate ||
    !data.completionDate ||
    data.completionDate >= data.startDate
  );
};

// Validate creating a record
export const createRecordSchema = recordBaseSchema
  .extend({
    links: z.array(recordLinkSchema).default([]),
    skillIds: z.array(z.string().uuid("Invalid skill ID")).default([]),
  })
  .refine(validateDateOrder, {
    message: "Completion date cannot be before start date",
    path: ["completionDate"],
  });

// Validate updating a record
export const updateRecordSchema = recordBaseSchema
  .omit({ categoryId: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  )
  .refine(validateDateOrder, {
    message: "Completion date cannot be before start date",
    path: ["completionDate"],
  });

// Validate record ID
export const recordIdSchema = z.object({
  id: z.string().uuid("Invalid record ID"),
});
