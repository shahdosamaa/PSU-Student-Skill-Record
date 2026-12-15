import { z } from "zod";
export const userIdSchema = z.object({
  id: z.string().uuid(),
});
export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(3).max(100).optional(),

  studentId: z.string().trim().max(50).nullable().optional(),

  faculty: z.string().trim().max(150).nullable().optional(),

  department: z.string().trim().max(150).nullable().optional(),

  academicYear: z.string().trim().max(50).nullable().optional(),

  bio: z.string().max(5000).nullable().optional(),

  profilePhotoUrl: z.string().url().nullable().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);