import { Router, Request, Response } from "express"
import { ApiResponse } from "../types/index.js"

import {
  createPostSchema,
  updatePostSchema,
  listPostsQuerySchema,
} from "../validation/postSchema.js"
import {
  getPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
} from "../services/postService.js"

const router = Router()

/**
 * GET /blog/posts
 * List all posts (public endpoint)
 */
router.get("/posts", async (req: Request, res: Response) => {
  try {
    // Validate query params (skip, take, published)
    const query = listPostsQuerySchema.parse({
      ...req.query,
      published: req.query.published !== undefined ? req.query.published : true,
    })

    // Fetch posts from database via service
    const result = await getPosts(query)

    // Success response
    const response: ApiResponse = {
      success: true,
      message: "Posts retrieved successfully",
      data: result,
    }

    res.json(response)
  } catch (error: any) {
    // Error response (validation or database)
    res.status(400).json({
      success: false,
      message: error.message || "Failed to retrieve posts",
    })
  }
})

/**
 * GET /blog/posts/:slug
 * Get single post by slug (public endpoint)
 */
router.get("/posts/:slug", async (req: Request, res: Response) => {
  try {
    // Extract slug from URL params
    const { slug } = req.params

    // Fetch post and increment view count
    const post = await getPostBySlug(slug)

    // Success response
    const response: ApiResponse = {
      success: true,
      message: "Post retrieved successfully",
      data: post,
    }

    res.json(response)
  } catch (error: any) {
    // Error response (post not found)
    res.status(404).json({
      success: false,
      message: error.message || "Post not found",
    })
  }
})

/**
 * POST /blog/posts
 * Create new post (admin only - future: auth required)
 */
router.post("/posts", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const data = createPostSchema.parse(req.body)

    // Create post in database
    const post = await createPost(data)

    // Success response
    const response: ApiResponse = {
      success: true,
      message: "Post created successfully",
      data: post,
    }

    res.status(201).json(response)
  } catch (error: any) {
    // Error response (validation or database)
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create post",
    })
  }
})

/**
 * PUT /blog/posts/:id
 * Update post (admin only - future: auth required)
 */
router.put('/posts/:id', async (req: Request, res: Response) => {
  try {
    // Extract ID from URL params
    const { id } = req.params
    // Validate request body
    const data = updatePostSchema.parse(req.body)
    
    // Update post in database
    const post = await updatePost(id, data)

    // Success response
    const response: ApiResponse = {
      success: true,
      message: "Post updated successfully",
      data: post,
    }

    res.json(response)

  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update post',
    })
  }
})

/**
 * DELETE /blog/posts/:id
 * Delete post (admin only - future: auth required)
 */
router.delete('/posts/:id', async (req: Request, res: Response) => {
  try {
    // extract ID
    const { id } = req.params
    // delete post
    await deletePost(id)
    // success response
    const response: ApiResponse = {
      success: true,
      message: "Post deleted successfully",
    }
    res.json(response)
    
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message || 'Failed to delete post',
    })
  }
})

export default router
