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
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, isSystem: true },
  })

  if (!category) {
    throw new Error("Category not found")
  }
  if (category.isSystem) {
    throw new Error("Cannot delete system category")
  }
  return prisma.category.delete({
    where: { id },
  })
}