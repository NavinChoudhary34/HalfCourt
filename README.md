# HALFCOURT

[Open the live site](https://halfcourt-webinars-wjsp.onrender.com/) · [Run locally](#run-locally) · [Configure email](#configure-email) · [Deploy on Render](#deploy-on-render)

HALFCOURT is a basketball webinar waitlist for fictional coach Marcus Reed. Players can choose one or more free sessions, enter their name and email once, and see confirmation on screen. The host sends seat invitations separately.

## January 12, 2027 · Live online

| Webinar | Start time (IST) | Duration | Level |
| --- | --- | --- | --- |
| The Art of Shooting | 5:00 PM | 60 min | Beginner |
| Handles & Footwork | 6:30 PM | 60 min | Intermediate |
| Basketball IQ | 8:00 PM | 90 min | All levels |

**Registration closes for all three sessions at 5:00 PM IST (UTC+05:30)** when the first webinar begins. The countdown and registration endpoint share the same cutoff.

## Run locally

Use Node.js 22.23.2 and npm to match the Render configuration. For a local preview, leave `DATABASE_URL` unset. You can try the entire form without PostgreSQL or a Resend account.

```sh
git clone https://github.com/NavinChoudhary34/HalfCourt.git
cd HalfCourt
npm ci
npx prisma generate
npm run dev
```

Open [localhost:3000](http://localhost:3000), choose **Attend**, and submit a test name and email. Each new email and webinar pair produces a JSON confirmation preview in the ignored `.local/` directory. Use synthetic data because previews contain the submitted name and email.

### Check your changes

With the preview running, open a second terminal in the project directory.

```sh
npm test
```

The [smoke test](smoke.mjs) checks the homepage, invalid submissions, multiple selections, case-insensitive duplicate handling and personalized previews. It removes the preview files it creates. If the preview uses another port, set `TEST_URL` to that local URL.

> Run this test only against local preview mode before the registration cutoff. It submits synthetic registrations and expects access to local files.

Run `npm run build` to generate Prisma Client and compile the production app.

## Configure email

The live site uses **restricted Resend testing**. Only the Resend account address receives email. Everyone else can still join the waitlist and see confirmation on screen.

Set these variables in the Render web service’s **Environment** tab. Keep credentials and the test address out of Git.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Required for production registrations. The Blueprint supplies the private PostgreSQL connection. |
| `RESEND_API_KEY` | Server-side Resend API key. Leave unset to disable email. |
| `EMAIL_FROM` | Use `Halfcourt <onboarding@resend.dev>` for tests. Use a verified sender for public delivery. |
| `RESEND_TEST_EMAIL` | Restricts delivery to this address. Set it to the Resend account email during testing. |

**To enable public confirmations**, verify a sending domain in Resend, change `EMAIL_FROM` to an address on that domain, remove `RESEND_TEST_EMAIL`, and redeploy. Test with an inbox you control. Removing the recipient restriction alone leaves delivery disabled for the test sender.

The app saves each selection before requesting delivery. If delivery fails, submitting the same selection again retries the unsent confirmation without adding a duplicate. Enabling email does not automatically send confirmations for earlier signups.

## Deploy on Render

The [Blueprint](render.yaml) defines a Next.js web service and a PostgreSQL database on free plans. It disables external database access and passes the internal connection string to the service.

1. For a new deployment, create a Render Blueprint from the repository’s `main` branch. Review the resources and plan limits before applying.
2. Configure the email variables above if needed. Render runs `npm ci && npm run build`, then `npx prisma db push --skip-generate && npm start`.
3. Confirm the intended commit is live. Submit a registration with an address you control and repeat it to check duplicate handling.

> **Waitlist retention** · The original free database is scheduled to expire on January 19, 2027. Export the signups securely or upgrade before expiry. Keep attendee exports outside the repository.

## Maintain the event

| File | What to change |
| --- | --- |
| [app/data.ts](app/data.ts) | Webinar titles, times, levels, descriptions and registration cutoff |
| [app/page.tsx](app/page.tsx) | Landing page, countdown, form and FAQ |
| [app/style.css](app/style.css) | Typography, colors and responsive layout |
| [app/api/register/route.ts](app/api/register/route.ts) | Zod validation, waitlist storage and confirmation copy |
| [prisma/schema.prisma](prisma/schema.prisma) | PostgreSQL signup fields and uniqueness constraint |

When rescheduling, update the date in the page, confirmation template, smoke test and this README alongside the cutoff. The API uses the session title and normalized email as the unique registration key. Renaming a session after signups begin can create duplicate registrations unless you migrate the existing rows.

The `sent` field records whether Resend accepted a confirmation request. Check Resend’s delivery history when investigating a missing email.
