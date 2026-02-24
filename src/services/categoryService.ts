import { prisma } from "../lib/prisma.js"

/**
 * Get all categories ordered alphabetically
 */
export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
  })
}

/**
 * Create a new category
 * Throws if name already exists (unique constraint)
 */
export async function createCategory(name: string) {
  return prisma.category.create({
    data: { name },
  })
}

/**
 * Delete category by ID
 */
export async function deleteCategory(id: string) {
  return prisma.category.delete({
    where: { id },
  })
}