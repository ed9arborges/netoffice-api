import { z } from 'zod'

/**
 * Post creation validation schema
 */
export const createPostSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  slug: z.string().min(3).max(200).optional(),
  excerpt: z.string().optional(),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  coverImg: z.string().url().optional().or(z.literal('')),
  category: z.string().default('General'),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
})

/**
 * Post update validation schema (all fields optional)
 */
export const updatePostSchema = createPostSchema.partial()

export const patchPostPublishedSchema = z.object({
  published: z.boolean(),
})

export const patchPostFeaturedSchema = z.object({
  featured: z.boolean(),
})

/**
 * Query params validation for list endpoint
 */
export const listPostsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  skip: z.coerce.number().min(0).default(0).optional(),
  take: z.coerce.number().min(1).max(100).default(10).optional(),
  published: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  category: z.string().trim().min(1).optional(),
})

export type CreatePostInput = z.infer<typeof createPostSchema>
export type UpdatePostInput = z.infer<typeof updatePostSchema>
export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>