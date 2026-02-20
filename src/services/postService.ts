import { PrismaClient } from '@prisma/client'
import { CreatePostInput, UpdatePostInput, ListPostsQuery } from '../validation/postSchema.js'

const prisma = new PrismaClient()

/**
 * Get all posts with pagination
 */
export async function getPosts(query: ListPostsQuery) {
  const { skip, take, published } = query
  const whereClause = published !== undefined ? { published } : {}

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.post.count({ where: whereClause }),
  ])

  return { posts, total, page: Math.floor(skip / take) + 1 }
}

/**
 * Get single post by slug
 */
export async function getPostBySlug(slug: string) {
  const post = await prisma.post.findUnique({
    where: { slug },
  })

  if (!post) {
    throw new Error(`Post with slug '${slug}' not found`)
  }

  // Increment view count
  await prisma.post.update({
    where: { id: post.id },
    data: { view: { increment: 1 } },
  })

  return post
}

/**
 * Get post by ID (admin use)
 */
export async function getPostById(id: string) {
  const post = await prisma.post.findUnique({
    where: { id },
  })

  if (!post) {
    throw new Error(`Post with ID '${id}' not found`)
  }

  return post
}

/**
 * Create new post
 */
export async function createPost(data: CreatePostInput) {
  const post = await prisma.post.create({
    data,
  })

  return post
}

/**
 * Update post
 */
export async function updatePost(id: string, data: UpdatePostInput) {
  const post = await prisma.post.update({
    where: { id },
    data,
  })

  return post
}

/**
 * Delete post
 */
export async function deletePost(id: string) {
  const post = await prisma.post.delete({
    where: { id },
  })

  return post
}