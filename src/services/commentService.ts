import { prisma } from "../lib/prisma.js"
import { CreateCommentInput } from "../validation/commentSchema.js"

/**
 * Get approved comments for a post by slug
 */
export async function getApprovedCommentsByPostSlug(slug: string) {
  // Find the post by slug
  const post = await prisma.post.findUnique({
    where: { slug },
  })

  if (!post) {
    throw new Error(`Post with slug '${slug}' not found`)
  }

  // Return only approved comments
  const comments = await prisma.comment.findMany({
    where: {
      postId: post.id,
      status: "approved",
    },
    orderBy: { createdAt: "asc" },
  })

  return comments
}

/**
 * Create a new comment for a post identified by slug
 * New comments are created with status = 'pending' (from Prisma default)
 */
export async function createCommentForPostSlug(
  slug: string,
  data: CreateCommentInput
) {
  // Ensure post exists
  const post = await prisma.post.findUnique({
    where: { slug },
  })

  if (!post) {
    throw new Error(`Post with slug '${slug}' not found`)
  }

  // Create the comment linked to this post
  const comment = await prisma.comment.create({
    data: {
      postId: post.id,
      name: data.name,
      email: data.email,
      content: data.content,
      // status will be 'pending' by default per Prisma schema
    },
  })

  return comment
}

/**
 * List comments with optional filters (for admin)
 */
export async function listCommentsForAdmin(options: {
  status?: "pending" | "approved" | "rejected"
  postId?: string
}) {
  const where: any = {
    ...(options.status ? { status: options.status } : {}),
    ...(options.postId ? { postId: options.postId } : {}),
  }

  const comments = await prisma.comment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      post: { select: { title: true, slug: true } },
    },
  })

  return comments
}

/**
 * Update comment status (approve or reject) for admin
 */
export async function updateCommentStatusForAdmin(
  id: string,
  status: "approved" | "rejected"
) {
  const comment = await prisma.comment.update({
    where: { id },
    data: { status },
  })

  return comment
}

/**
 * Delete a comment (admin only)
 */
export async function deleteCommentForAdmin(id: string) {
  const comment = await prisma.comment.delete({
    where: { id },
  })
  return comment
}