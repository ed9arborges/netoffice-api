import { Router, Request, Response } from "express"
import blogRoutes from "./blog.js"

const router = Router()

/**
 * Root Endpoint
 * API information and available endpoints
 *
 * @route GET /
 * @returns {Object} API metadata
 */
router.get("/", (req: Request, res: Response) => {
  res.json({
    service: "starter-api",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/health",
      blog: "/blog",
    },
  })
})

/**
 * Health Check Endpoint
 * Verifies if the API is operational
 *
 * @route GET /health
 * @returns {Object} API status
 */
router.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "API is running",
    corsOrigin: {
      frontend: process.env.FRONTEND_URL || null,
      admin: process.env.FRONTEND_ADMIN_URL || null,
    },
    nodeEnv: process.env.NODE_ENV || "development",
  })
})

/**
 * Blog Routes
 */
router.use("/blog", blogRoutes)

export default router
