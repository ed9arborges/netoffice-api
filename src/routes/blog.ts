import { Router, Request, Response } from "express"
import { ApiResponse } from "../types/index.js"
import categoriesRouter from "./categories.js"
import { createCommentSchema } from "../validation/commentSchema.js"
import {
  getApprovedCommentsByPostSlug,
  createCommentForPostSlug,
  listCommentsForAdmin,
  updateCommentStatusForAdmin,
  deleteCommentForAdmin,
} from "../services/commentService.js"

import {
  createPostSchema,
  updatePostSchema,
  listPostsQuerySchema,
  patchPostPublishedSchema,
  patchPostFeaturedSchema,
} from "../validation/postSchema.js"
import {
  getPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  updatePostPublished,
  updatePostFeatured,
  getBlogAdminStats,
} from "../services/postService.js"

import { requireAdminAuth } from "../middleware/requireAdminAuth.js"

const router = Router()

/**
 * GET /blog/posts
 * List all posts (public endpoint)
 */
router.get("/posts", async (req: Request, res: Response) => {
  try {
    // Validate query params (skip, take, published)
    const query = listPostsQuerySchema.parse(req.query)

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
 * GET /blog/posts/:slug/comments
 * List approved comments for a post (public endpoint)
 */
router.get("/posts/:slug/comments", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params

    const comments = await getApprovedCommentsByPostSlug(slug)

    const response: ApiResponse = {
      success: true,
      message: "Comments retrieved successfully",
      data: comments,
    }

    res.json(response)
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message || "Failed to retrieve comments",
    })
  }
})

/**
 * POST /blog/posts/:slug/comments
 * Create a new comment for a post (public endpoint, starts as pending)
 */
router.post("/posts/:slug/comments", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params

    // Validate request body
    const data = createCommentSchema.parse(req.body)

    // Create comment (will be pending by default)
    const comment = await createCommentForPostSlug(slug, data)

    const response: ApiResponse = {
      success: true,
      message: "Comment submitted successfully and is pending approval",
      data: {
        id: comment.id,
        name: comment.name,
        content: comment.content,
        status: comment.status,
        createdAt: comment.createdAt,
      },
    }

    res.status(201).json(response)
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to submit comment",
    })
  }
})

/**
 * GET /blog/admin/comments
 * List comments for admin with optional filters
 * Query params:
 *  - status: pending | approved | rejected (optional)
 *  - postId: string (optional)
 */
router.get("/admin/comments", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { status, postId } = req.query

    const comments = await listCommentsForAdmin({
      status:
        typeof status === "string" &&
        ["pending", "approved", "rejected"].includes(status)
          ? (status as "pending" | "approved" | "rejected")
          : undefined,
      postId: typeof postId === "string" ? postId : undefined,
    })

    const response: ApiResponse = {
      success: true,
      message: "Comments retrieved successfully",
      data: comments,
    }

    res.json(response)
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to retrieve comments",
    })
  }
})

/**
 * PATCH /blog/admin/comments/:id/approve
 * Approve a comment
 */
router.patch(
  "/admin/comments/:id/approve",
  requireAdminAuth,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params

      const comment = await updateCommentStatusForAdmin(id, "approved")

      const response: ApiResponse = {
        success: true,
        message: "Comment approved successfully",
        data: comment,
      }

      res.json(response)
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to approve comment",
      })
    }
  }
)

/**
 * PATCH /blog/admin/comments/:id/reject
 * Reject a comment
 */
router.patch(
  "/admin/comments/:id/reject",
  requireAdminAuth,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params

      const comment = await updateCommentStatusForAdmin(id, "rejected")

      const response: ApiResponse = {
        success: true,
        message: "Comment rejected successfully",
        data: comment,
      }

      res.json(response)
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to reject comment",
      })
    }
  }
)

/**
 * POST /blog/posts
 * Create new post (admin only 
 */
router.post("/posts", requireAdminAuth, async (req: Request, res: Response) => {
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
 * Update post (admin only )
 */
router.put("/posts/:id", requireAdminAuth, async (req: Request, res: Response) => {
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
      message: error.message || "Failed to update post",
    })
  }
})

/**
 * PATCH /blog/posts/:id/featured
 * Update only the featured flag (admin only)
 */
router.patch(
  "/posts/:id/featured",
  requireAdminAuth,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const body = patchPostFeaturedSchema.parse(req.body)
      const post = await updatePostFeatured(id, body.featured)
      return res.json({
        success: true,
        message: "Featured updated successfully",
        data: post,
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to update featured",
      })
    }
  }
)

/**
 * PATCH /blog/posts/:id/published
 * Update only the published flag (admin only)
 */
router.patch(
  "/posts/:id/published",
  requireAdminAuth,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const body = patchPostPublishedSchema.parse(req.body)
      const post = await updatePostPublished(id, body.published)
      return res.json({
        success: true,
        message: "Published updated successfully",
        data: post,
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to update published",
      })
    }
  }
)

/**
 * GET /blog/admin/stats
 * Returns counts for dashboard (admin only)
 */
router.get("/admin/stats", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const stats = await getBlogAdminStats()
    return res.json({
      success: true,
      message: "Stats retrieved successfully",
      data: stats,
    })
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to retrieve stats",
    })
  }
})

/**
 * DELETE /blog/posts/:id
 * Delete post (admin only )
 */
router.delete("/posts/:id", requireAdminAuth, async (req: Request, res: Response) => {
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
      message: error.message || "Failed to delete post",
    })
  }
})

/**
 * DELETE /blog/admin/comments/:id
 * Delete a comment (admin only)
 */
router.delete(
  "/admin/comments/:id",
  requireAdminAuth,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      await deleteCommentForAdmin(id)
      return res.status(204).send()
    } catch (error: any) {
      if (error.code === "P2025") {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        })
      }
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to delete comment",
      })
    }
  }
)

// Mount categories routes
router.use(categoriesRouter)

export default router
