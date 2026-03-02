import { Router, type Request, type Response } from "express"
import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma.js"
import cookieParser from "cookie-parser"
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  type JwtPayload,
} from "../lib/jwt.js"

const router = Router()

const isProd = process.env.NODE_ENV === "production"

const accessCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 15 * 60 * 1000, // 15 min
}

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
}

/**
 * POST /auth/login
 */
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string }

  if (!email || !password) {
    res.status(400).json({ success: false, message: "Email and password are required" })
    return
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  })

  if (!user || !user.active || user.role !== "admin" || !user.passwordHash) {
    res.status(401).json({ success: false, message: "Invalid credentials" })
    return
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash)
  if (!isValidPassword) {
    res.status(401).json({ success: false, message: "Invalid credentials" })
    return
  }

  const payload: JwtPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  }

  const accessToken = signAccessToken(payload)
  const refreshToken = signRefreshToken(payload)

  res.cookie("access_token", accessToken, accessCookieOptions)
  res.cookie("refresh_token", refreshToken, refreshCookieOptions)

  res.json({
    success: true,
    message: "Logged in successfully",
    data: { role: user.role, email: user.email },
  })
})

/**
 * GET /auth/me
 */
router.get("/me", (req: Request, res: Response) => {
  const token = req.cookies?.access_token as string | undefined
  if (!token) {
    res.status(401).json({ success: false, message: "Not authenticated" })
    return
  }

  try {
    const payload = verifyAccessToken(token)
    res.json({
      success: true,
      data: {
        id: payload.sub,
        role: payload.role,
        email: payload.email,
      },
    })
  } catch {
    res.status(401).json({ success: false, message: "Invalid token" })
  }
})

/**
 * POST /auth/refresh
 */
router.post("/refresh", (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refresh_token as string | undefined
  if (!refreshToken) {
    res.status(401).json({ success: false, message: "Refresh token missing" })
    return
  }

  try {
    const payload = verifyRefreshToken(refreshToken)

    const newAccessToken = signAccessToken({
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
    })

    res.cookie("access_token", newAccessToken, accessCookieOptions)
    res.json({ success: true, message: "Access token refreshed" })
  } catch {
    res.status(401).json({ success: false, message: "Invalid refresh token" })
  }
})

/**
 * POST /auth/logout
 */
router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie("access_token", { path: "/" })
  res.clearCookie("refresh_token", { path: "/" })

  res.json({ success: true, message: "Logged out successfully" })
})

export default router