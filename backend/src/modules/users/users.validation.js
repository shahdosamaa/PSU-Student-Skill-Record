
import { z } from "zod";

export const userIdSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(3).max(100).optional(),

  studentId: z.string().trim().max(50).nullable().optional(),

  facultyId: z.string().uuid("Invalid faculty ID").nullable().optional(),

  departmentId: z.string().uuid("Invalid department ID").nullable().optional(),

  academicYear: z.enum([
    "First Year",
    "Second Year",
    "Third Year",
    "Fourth Year",
    "Fifth Year",
  ]).nullable().optional(),

  bio: z.string().max(5000).nullable().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

 
// Validate user status update
export const updateUserStatusSchema = z.object({
  isActive: z.boolean({
    required_error: "isActive is required",
    invalid_type_error: "isActive must be a boolean",
  }),
});
