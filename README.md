# Halfcourt

Use Node 22.23.2 and npm. Run `npm ci`, `npx prisma generate`, then `npm run dev`. Open http://localhost:3000. With DATABASE_URL absent, development writes one JSON preview per registration in .local and sends no email. Use synthetic data only. Run `node smoke.mjs` against this local preview before registration closes.

## Render

Push to GitHub and create a Blueprint using render.yaml. Review plan availability, database expiry and any costs before applying. Set RESEND_API_KEY and EMAIL_FROM (e.g. Halfcourt <events@your-verified-domain>) in Render. Never commit credentials. The Blueprint connects PostgreSQL via DATABASE_URL. Production requires DATABASE_URL. Without both email settings, signups are saved with on-screen confirmation only.

Check a registration using an inbox you control, confirm delivery, then repeat to check deduplication. PostgreSQL stores one Signup per email and webinar. sent means Resend accepted the message. Resubmit failed confirmations to retry. The host handles invitations separately.

Edit app/data.ts and the date/time copy in app/page.tsx and app/api/register/route.ts before changing the event. Session titles are database keys. Avoid renaming them after launch.
