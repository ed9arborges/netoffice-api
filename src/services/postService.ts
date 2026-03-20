import { prisma } from "../lib/prisma.js"
import {
  CreatePostInput,
  UpdatePostInput,
  ListPostsQuery,
} from "../validation/postSchema.js"

/**
 * Get all posts with pagination
 */
export async function getPosts(query: ListPostsQuery) {
  const { page = 1, limit = 10, skip, take, published, featured, category } = query

  const resolvedTake = take ?? limit
  const resolvedSkip = skip ?? (page - 1) * resolvedTake

  const whereClause = {
    ...(published !== undefined ? { published } : {}),
    ...(featured !== undefined ? { featured } : {}),
    ...(category ? { category } : {}),
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: whereClause,
      skip: resolvedSkip,
      take: resolvedTake,
      orderBy: { createdAt: "desc" },
    }),
    prisma.post.count({ where: whereClause }),
  ])

  return {
    posts,
    total,
    page: Math.floor(resolvedSkip / resolvedTake) + 1,
    limit: resolvedTake,
    totalPages: Math.ceil(total / resolvedTake),
  }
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
  // Generate base slug from title
  let slug = data.title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")

  // Check if slug already exists
  let exists = await prisma.post.findUnique({ where: { slug } })

  // If exists, add numeric suffix
  let counter = 1
  while (exists) {
    slug = `${slug}-${counter}`
    exists = await prisma.post.findUnique({ where: { slug } })
    counter++
  }

  // Create post with guaranteed unique slug
  const post = await prisma.post.create({
    data: { ...data, slug },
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
 * Update post published status
 */
export async function updatePostPublished(id: string, published: boolean) {
  const post = await prisma.post.update({
    where: { id },
    data: { published },
  })
  return post
}

/**
 * Update post featured status
 */
export async function updatePostFeatured(id: string, featured: boolean) {
  const post = await prisma.post.update({
    where: { id },
    data: { featured },
  })
  return post
}

/**
 * Get blog admin statistics (posts + users counts)
 */
export async function getBlogAdminStats() {
  const [totalPostsCount, totalUsersCount, draftPostsCount, publishedPostsCount] = await Promise.all([
    prisma.post.count(),
    prisma.user.count({where: {active: true}}),
    prisma.post.count({ where: { published: false } }),
    prisma.post.count({ where: { published: true } }),
  ])
  return {
    totalPostsCount,
    totalUsersCount,
    draftPostsCount,
    publishedPostsCount,
  }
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
