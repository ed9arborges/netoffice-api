# Contact API Starter

Minimal Express API for a contact form, designed to pair with the Next.js frontend.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set SMTP credentials:

```env
SMTP_HOST=mail.example.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=contact@example.com
SMTP_PASS=your_password

EMAIL_FROM=contact@example.com
EMAIL_TO=contact@example.com

FRONTEND_URL=http://localhost:3000
```

## Run

```bash
npm run dev
```

API runs at `http://localhost:3001`.

## Endpoints

### POST `/contact`

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Hello, I would like more information."
}
```

### GET `/health`

Returns a simple health check.

## Notes

- CORS is restricted to `FRONTEND_URL`.
- Server-side validation mirrors the client schema.
