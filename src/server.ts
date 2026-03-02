import express, { Express, Request, Response, NextFunction } from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.js"
import dotenv from "dotenv"
import routes from "./routes/index.js"
import { ApiResponse } from "./types/index.js"

// Load environment variables
dotenv.config()

const app: Express = express()
const PORT = process.env.PORT || 3001

/**
 * CORS Configuration
 * Allows requests from the frontend specified in FRONTEND_URL
 */
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  process.env.FRONTEND_ADMIN_URL || "http://localhost:3002",
]

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "browserrefreshed"],
  optionsSuccessStatus: 204,
}

app.use(cors(corsOptions))

// Explicit OPTIONS handler for all routes
app.options("*", cors(corsOptions))

app.use(cookieParser())

/**
 * Middleware for JSON and URL-encoded parsing
 */
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

/**
 * Mount all API routes
 */
app.use("/", routes)
app.use("/auth", authRouter)

/**
 * 404 Handler
 * Handles requests to undefined routes
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.path,
    method: req.method,
  })
})

/**
 * Global Error Handler
 * Catches unhandled errors and returns standardized response
 *
 * @param err - Caught error
 * @param req - Express Request
 * @param res - Express Response
 * @param next - Next function
 */
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Unhandled error:", err.stack)

  const errorResponse: ApiResponse = {
    success: false,
    message: "Internal server error",
  }

  res.status(500).json(errorResponse)
})

/**
 * Starts the Express server
 * Displays confirmation messages in the console
 */
app.listen(PORT, () => {
  console.log(`🚀 API server running on port ${PORT}`)
  console.log(`📧 Email service configured`)
  console.log(`🌐 CORS enabled for: ${allowedOrigins}`)
  console.log(`📝 NODE_ENV: ${process.env.NODE_ENV || "not set"}`)
})
