import { Router, Request, Response } from "express"
import { ApiResponse } from "../types/index.js"
import {
  getCategories,
  createCategory,
  deleteCategory,
} from "../services/categoryService.js"

const router = Router()

/**
 * GET /blog/categories
 * List all categories
 */
router.get("/categories", async (req: Request, res: Response) => {
  try {
    const categories = await getCategories()
    const response: ApiResponse = {
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
    }
    res.json(response)
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message })
  }
})

/**
 * POST /blog/categories
 * Create a new category
 */
router.post("/categories", async (req: Request, res: Response) => {
  try {
    const { name } = req.body
    if (!name || name.trim().length < 2) {
      res.status(400).json({ success: false, message: "Name must be at least 2 characters" })
      return
    }
    const category = await createCategory(name.trim())
    const response: ApiResponse = {
      success: true,
      message: "Category created successfully",
      data: category,
    }
    res.status(201).json(response)
  } catch (error: any) {
    // Unique constraint violation
    if (error.code === "P2002") {
      res.status(409).json({ success: false, message: "Category already exists" })
      return
    }
    res.status(400).json({ success: false, message: error.message })
  }
})

/**
 * DELETE /blog/categories/:id
 * Delete a category by ID
 */
router.delete("/categories/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    await deleteCategory(id)
    res.json({ success: true, message: "Category deleted successfully" })
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message })
  }
})

export default router