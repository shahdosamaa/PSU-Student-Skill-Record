
import { z } from "zod";

export const facultyIdSchema = z.object({
  id: z.string().uuid("Invalid faculty ID"),
});
