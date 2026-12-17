
import { z } from "zod";

// Validate record ID in URL parameters
export const reviewRecordIdSchema = z.object({
  id: z.string().uuid("Invalid record ID"),
});

// Validate approval request
export const approveRecordSchema = z.object({
  comment: z.string().trim().max(1000).optional(),
});

// Validate rejection request
export const rejectRecordSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(1, "Rejection reason is required")
    .max(1000, "Rejection reason must not exceed 1000 characters"),
});
