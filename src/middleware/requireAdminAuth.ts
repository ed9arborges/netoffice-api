import type { Request, Response, NextFunction } from "express"
import { verifyAccessToken } from "../lib/jwt.js"

/**
 * Requires valid access_token cookie and admin role.
 * Use on all admin/edit routes; returns 401/403 when missing or not admin.
 */
export function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.access_token as string | undefined

  if (!token) {
    res.status(401).json({ success: false, message: "Authentication required" })
    return
  }

  try {
    const payload = verifyAccessToken(token)
    if (payload.role !== "admin") {
      res.status(403).json({ success: false, message: "Admin access required" })
      return
    }
    ;(req as any).user = payload
    next()
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" })
  }
}