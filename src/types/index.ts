/**
 * Global API types and interfaces
 */

/**
 * Contact form data
 */
export interface ContactData {
  name: string
  email: string
  message: string
}

/**
 * SMTP email server configuration
 */
export interface SMTPConfig {
  host: string
  port: number
  secure: boolean
  auth: {
    user: string
    pass: string
  }
}

/**
 * Email sending result
 */
export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Standard API response
 */
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  errors?: Array<{
    field?: string
    message: string
  }>
}

/**
 * Application environment variables
 */
export interface EnvVariables {
  PORT: string
  FRONTEND_URL: string
  SMTP_HOST: string
  SMTP_PORT: string
  SMTP_SECURE: string
  SMTP_USER: string
  SMTP_PASS: string
  EMAIL_FROM: string
  EMAIL_TO: string
}

/**
 * Type declaration for process.env
 */
declare global {
  namespace NodeJS {
    interface ProcessEnv extends Partial<EnvVariables> {}
  }
}
