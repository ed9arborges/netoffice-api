import express, { Router, Request, Response } from "express"
import { sendContactEmail } from "../services/emailService.js"
import { ApiResponse } from "../types/index.js"
import { contactSchema, type ContactData } from "../validation/contactSchema.js"
const router: Router = express.Router()

/**
 * POST /contact
 *
 * Endpoint for sending contact email with Zod validation
 *
 * Process:
 * 1. Receive POST request with JSON body
 * 2. Validate request body against contactSchema (Zod)
 * 3. If validation fails: return 400 with detailed field errors
 * 4. If validation passes: data is trimmed/normalized automatically
 * 5. Send email via SMTP using emailService
 * 6. Return 200 success or 500 error response
 *
 * @route POST /contact
 * @param {ContactData} req.body - Form data (name, email, message)
 * @returns {ApiResponse} Response with success or error
 *
 * @example
 * POST /contact
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "message": "Hello, I would like more information..."
 * }
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Message sent successfully!"
 * }
 *
 * Validation error response (400):
 * {
 *   "success": false,
 *   "message": "Invalid data",
 *   "errors": [{ "field": "email", "message": "Invalid email" }]
 * }
 */
router.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    /**
     * Honeypot check: verify BEFORE Zod parsing
     * Check raw req.body because Zod transforms might affect the value
     */
    if (req.body.website && req.body.website.trim() !== "") {
      const response: ApiResponse = {
        success: true,
        message: "Message sent successfully!",
      }
      res.status(200).json(response)
      return
    }

    /**
     * Zod validation with safeParse
     * - safeParse returns { success, data } or { success, error }
     * - Does NOT throw; always returns result object
     * - If success=true: data contains validated & transformed values
     * - If success=false: error contains ZodError with issues array
     */
    const result = contactSchema.safeParse(req.body)

    // Check if validation failed
    if (!result.success) {
      /**
       * Format Zod errors for API response
       * - result.error.issues is array of validation errors
       * - Each issue has: path (field name), message (error text)
       * - Map to standardized { field, message } format
       */
      const response: ApiResponse = {
        success: false,
        message: "Invalid data",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."), // Field name (e.g., "email")
          message: issue.message, // Error message (e.g., "Invalid email")
        })),
      }
      res.status(400).json(response)
      return
    }

    /**
     * Validation passed: result.data contains clean data
     * - All fields are trimmed (leading/trailing spaces removed)
     * - Email is normalized to lowercase
     * - Data is type-safe (ContactData type)
     */
    const { name, email, message } = result.data

    // Send email using validated data
    const emailResult = await sendContactEmail({ name, email, message })

    if (emailResult.success) {
      const response: ApiResponse = {
        success: true,
        message: "Message sent successfully!",
      }
      res.status(200).json(response)
    } else {
      throw new Error(emailResult.error || "Failed to send email")
    }
  } catch (error) {
    console.error("❌ Error processing contact:", error)

    const response: ApiResponse = {
      success: false,
      message: "Error sending message. Please try again later.",
    }
    res.status(500).json(response)
  }
})

export default router
