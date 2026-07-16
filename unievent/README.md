# UniEvent

Event registration and QR check-in system for university events. MERN stack
(MongoDB, Express, React, Node.js).

## Project Structure

```
unievent/
├── client/     React 19 + Vite + Tailwind frontend
└── server/     Node.js + Express + MongoDB backend
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB running locally, or a MongoDB Atlas connection string
- An SMTP account for sending verification emails (e.g. a free
  [Mailtrap](https://mailtrap.io) sandbox for development, or a Gmail
  App Password)

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in:

- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` — your email provider's
  credentials
- Leave `CLIENT_URL=http://localhost:5173` and `PORT=5000` as-is unless you
  need to change ports

Start the backend:

```bash
npm run dev
```

You should see `MongoDB connected` and `UniEvent server running on port 5000`.

## 2. Frontend setup

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite will start on `http://localhost:5173` and proxy `/api` requests to the
backend on port 5000 (see `client/vite.config.js`), so no CORS configuration
is needed in development.

## 3. Using the app

1. Open `http://localhost:5173`
2. Click **Create Event** to register as an organizer, or **Sign In → Sign up**
   to register as an attendee
3. Since email verification requires a working SMTP connection, check your
   SMTP provider's inbox (e.g. Mailtrap's sandbox) for the verification link
4. After verifying, log in — you'll be redirected to the correct dashboard
   based on your role
5. As an organizer: **Create Event** → fill in the form → the event appears
   on the public landing page
6. As an attendee: browse events → **Get Ticket** → **Confirm Registration**
   → your QR ticket is generated
7. Back on the organizer side: **Scan Tickets** opens your device camera to
   check attendees in

## Notes

- Uploaded event images are stored in `server/uploads/events` and served at
  `/uploads/...` — this folder is gitignored, so it will be empty on a fresh
  clone
- The JWT is stored in an httpOnly cookie, not localStorage
- QR codes encode only a UUID (the registration ID's `qrCode` field) — no
  personal data is embedded in the QR code itself

## Troubleshooting

- **"MongoDB connection error"** — make sure MongoDB is running locally
  (`mongod`) or that your Atlas connection string and IP allowlist are correct
- **Verification emails not arriving** — double-check your SMTP credentials;
  Mailtrap's free sandbox is the easiest way to test this without sending
  real email
- **Camera doesn't open when scanning tickets** — browser camera access
  requires HTTPS or `localhost`; this works out of the box in local dev but
  will need HTTPS if you deploy
