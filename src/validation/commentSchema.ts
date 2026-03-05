import { z } from "zod"

/**
 * Comment creation validation schema
 */
export const createCommentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .email("Invalid email address"),
  content: z
    .string()
    .trim()
    .min(5, "Comment must be at least 5 characters")
    .max(1000, "Comment must be at most 1000 characters"),
})

export type CreateCommentInput = z.infer<typeof createCommentSchema>