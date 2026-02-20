import { z } from "zod"

export const contactSchema = z.object({
  /**
   * Name field
   * - Trimmed automatically (leading/trailing spaces removed)
   * - Must be 2-100 characters after trimming
   */
  name: z
    .string()
    .transform((v) => v.trim())
    .pipe(
      z
        .string()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name must be at most 100 characters"),
    ),

  /**
   * Email field
   * - Trimmed and normalized to lowercase
   * - Must be valid email format
   */
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(z.string().email("Invalid email")),

  /**
   * Message field
   * - Trimmed automatically
   * - Must be 10-5000 characters after trimming
   */
  message: z
    .string()
    .transform((v) => v.trim())
    .pipe(
      z
        .string()
        .min(10, "Message must be at least 10 characters")
        .max(5000, "Message must be at most 5000 characters"),
    ),

  website: z
    .string()
    .optional()
    .refine((val) => !val || val.trim() === "", {
      message: "Bot detected",
    }),
})

/**
 * TypeScript type inferred from schema
 * Ensures type safety across validation and email service
 */
export type ContactData = z.infer<typeof contactSchema>
