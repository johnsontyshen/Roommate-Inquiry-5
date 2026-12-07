# Roommate Inquiry – 3280 Fifth Ave

Static form (`public/`) + Vercel serverless functions (`api/`).

- `api/slots.js` – viewing slots for the next 7 days (edit hours in `lib/slots.js`)
- `.claude/skills/5-roommate-inquiry-drafter/` – Claude skill that drafts email replies to inquiries; facts live in `property-facts.md` (not used by the site itself)
- `api/submit.js` – validates and emails a summary, subject `5-Roommate-Inquiry-<First Last>`

## Deploy
1. Push to GitHub, import the repo in Vercel.
2. Set env vars (see `.env.example`): `GMAIL_APP_PASSWORD` (Google App Password for 3280fifthave@gmail.com).
3. Deploy.

## Run locally
```bash
npm install
cp .env.example .env.local   # then fill in GMAIL_APP_PASSWORD
npx vercel dev               # opens http://localhost:3000
```
