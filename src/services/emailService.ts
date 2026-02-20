import nodemailer, { Transporter } from "nodemailer"
import dotenv from "dotenv"
import { ContactData, EmailResult, SMTPConfig } from "../types/index.js"

dotenv.config()

/**
 * SMTP transporter configuration
 * Uses cPanel credentials configured in .env
 */
const smtpConfig: SMTPConfig = {
  host: process.env.SMTP_HOST || "",
  port: parseInt(process.env.SMTP_PORT || "465"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
}

/**
 * Nodemailer transporter configured with cPanel SMTP
 */
const transporter: Transporter = nodemailer.createTransport(smtpConfig)

/**
 * Verifies connection to SMTP server
 * Executes automatically when service starts
 */
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP configuration error:", error.message)
  } else {
    console.log("✅ SMTP server ready to send emails")
  }
})

/**
 * Sends contact email through configured SMTP
 *
 * @param data - Contact form data
 * @param data.name - Full name of sender
 * @param data.email - Sender's email (used in reply-to)
 * @param data.message - Form message
 * @returns Promise with send result (success and messageId)
 * @throws Error if email sending fails
 *
 * @example
 * ```typescript
 * await sendContactEmail({
 *   name: 'John Doe',
 *   email: 'john@example.com',
 *   message: 'Hello, I would like more information...'
 * })
 * ```
 */
export async function sendContactEmail({
  name,
  email,
  message,
}: ContactData): Promise<EmailResult> {
  const mailOptions = {
    from: `"${name}" <${process.env.EMAIL_FROM}>`, // Sender (uses configured email)
    to: process.env.EMAIL_TO, // Recipient (where you receive messages)
    replyTo: email, // Visitor's email for direct replies
    subject: `Nova mensagem de contato de ${name}`,
    text: `
Nome: ${name}
Email: ${email}

Mensagem:
${message}
    `,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1d2a3a;">Nova Mensagem de Contato</h2>
        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Nome:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        </div>
        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <p><strong>Mensagem:</strong></p>
          <p style="white-space: pre-wrap;">${message}</p>
        </div>
        <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
          Esta mensagem foi enviada através do formulário de contato do website.
        </p>
      </div>
    `,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log("✅ Email sent successfully:", info.messageId)

    return {
      success: true,
      messageId: info.messageId,
    }
  } catch (error) {
    console.error("❌ Error sending email:", error)

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export default { sendContactEmail }
