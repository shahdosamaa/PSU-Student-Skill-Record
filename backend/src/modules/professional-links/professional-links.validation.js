
import { z } from "zod";

// Validate professional link ID
export const professionalLinkIdSchema = z.object({
  id: z.string().uuid("Invalid professional link ID"),
});

// Create professional link validation
export const createProfessionalLinkSchema = z.object({
  platform: z.enum(["LINKEDIN", "GITHUB", "BEHANCE", "PORTFOLIO"]),

  url: z
    .string()
    .trim()
    .url("Please provide a valid URL")
    .max(2000, "URL cannot exceed 2000 characters"),
});

// Update professional link validation
export const updateProfessionalLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Please provide a valid URL")
    .max(2000, "URL cannot exceed 2000 characters"),
});
