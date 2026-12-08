# Portfolio

Personal portfolio site of Samuel Santos, full stack developer focused on backend, APIs and databases.

Live: https://samuel-santos-portfolio.vercel.app

Changes pushed to `main` are deployed by Vercel.

## Stack

- Plain HTML, CSS and JavaScript (no build step)
- Vercel serverless function (`api/contact.js`) for the contact form
- Resend for email delivery

## Environment variables

Set these in the Vercel project settings:

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Address that receives the messages |
| `CONTACT_FROM` | Optional verified sender |
