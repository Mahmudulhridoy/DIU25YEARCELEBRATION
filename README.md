# DIU 25 Years Celebration Management System

Full-stack web app for managing registration, role-based dashboards, payments,
and digital event passes for DIU's 25th anniversary celebration.

**Stack:** React (Vite) + CSS · Node.js/Express · MySQL · JWT · PDFKit · node-cron

## Project Structure

```
diu25-project/
├── backend/          Express API, MySQL access, auth, payments, cron job
├── frontend/          React app (Vite) — RC150-style homepage + dashboards
└── database/
    └── schema.sql     MySQL schema, seed events, fee structure
```

## 1. Database Setup

1. Make sure MySQL is running locally.
2. Import the schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. This creates the `diu25_celebration` database with `users`, `payments`,
   `events`, `event_passes`, and `fee_structure` tables, plus a few sample events.

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your MySQL credentials and a strong `JWT_SECRET`.

```bash
npm run dev     # starts on http://localhost:5000 with nodemon
# or
npm start
```

Health check: `GET http://localhost:5000/api/health`

### Creating the first admin user

There's no public "become admin" endpoint by design. Register a normal user via
`/api/auth/register`, then manually update their role in MySQL:

```sql
UPDATE users SET role = 'admin', status = 'paid', approval_status = 'approved' WHERE email = 'you@example.com';
```

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173
```

If your backend runs somewhere other than `http://localhost:5000/api`, create
`frontend/.env` with:

```
VITE_API_URL=http://localhost:5000/api
```

## Security Notes

A security review was done on this project. Fixed directly in the code:

- **Admin self-registration removed** — `POST /api/auth/register` no longer accepts `role: "admin"`. Admins can only be created manually via SQL (see above), so nobody can grant themselves admin by calling the API directly.
- **Payment amount is no longer trusted from the client** — the fee is looked up server-side from the user's role (`ROLE_FEES` in `routes/payment.js`), not read from the request body. Previously a request could submit any `amount` and have it accepted.
- **Event participation enforces role match server-side** — `PUT /api/events/:id/participation` now re-checks that the event's audience matches the user's role (and that they're approved + paid) before allowing a join, instead of relying on the frontend only showing the right events.
- **Rate limiting** on `/api/auth/*` (20 requests/15 min) and `/api/payment` (10 requests/15 min) to slow down brute-force login attempts and spam registrations/payment submissions.
- **`helmet` middleware** added for standard protective HTTP headers.
- **CORS fails safe** — if `CLIENT_URL` isn't set, the server now defaults to the local dev frontend instead of `*` (any origin).
- **Server-side password strength check** — minimum 8 characters, enforced in `routes/auth.js` (not just the frontend `required` attribute).
- **bcrypt cost factor raised** from 10 to 12.
- **JWT lifetime shortened** from 7 days to 1 day (`JWT_EXPIRES_IN` in `.env`).
- **Event pass PDFs are no longer a public static folder** — `/passes` used to be served with `express.static`, reachable by anyone who found or guessed a filename. Passes are now served through authenticated routes (`GET /api/passes/my`, or `GET /api/passes/:userId` for admins), scoped to the requesting user.

**Known remaining gaps** (not fixed, for reasons noted):

- **No email verification** — registering doesn't confirm the person actually owns the email address they entered. This needs a real email-sending service (SMTP credentials or a provider like SendGrid), which isn't something that can be wired up without your own account/credentials. The admin approval step partially compensates for this.
- **JWTs are stored in `localStorage` with no server-side revocation** — shortening the token lifetime (above) reduces the exposure window, but a genuinely stolen token still works until it expires. The full fix (httpOnly cookie-based sessions) is a larger architecture change to the auth flow on both frontend and backend, not a small patch.

## Core Feature Notes

- **Identity verification (Admin Approval Queue):** since there's no access to
  DIU's real student database or an OTP service, students/alumni must submit a
  **Student ID + Date of Birth**, and faculty/ex-faculty must submit a
  **Faculty ID**, at registration. Every non-admin account starts with
  `approval_status = 'pending'` and cannot pay or receive an event pass until
  an admin reviews and approves it from the **Approvals** tab on the Admin
  Dashboard. This is enforced both in the UI (payment form is hidden) and on
  the backend (`POST /api/payment` rejects unapproved users), so it can't be
  bypassed by calling the API directly.
- **Role-based events:** each event is tagged with an `audience` — either
  `public` (shown to everyone) or a specific role (`alumni`, `student`,
  `faculty`, `ex_faculty`). Once a user's payment is verified, their dashboard's
  **"Your Events"** section calls `GET /api/events/my`, which returns public
  events plus events matching their own role only — so an alumnus never sees
  the student talent showcase, and vice versa. Each event shows venue, date/time,
  an optional highlight (e.g. "Live performance by Chirkutt" for the concert),
  and an optional prize amount. Users can **join** or **cancel** their
  participation any time before the event's date — after that, the toggle
  locks server-side (`PUT /api/events/:id/participation`), and cancelling just
  flips a status flag rather than deleting the record, so history is preserved.
- **Payment rule:** every payment — bKash, Nagad, Rocket, or Cash — is submitted
  as `pending` and requires manual admin verification from the Admin Dashboard's
  Payments tab before the user is marked `paid`. There's no live payment gateway
  to auto-confirm a transaction ID against, so this manual check is the actual
  authentication step: it also doubles as the gate that unlocks a user's
  role-based event list (`GET /api/events/my`), so nobody sees their events
  until both their identity (registration) and their payment have been reviewed
  by an admin.
- **Auto-delete:** a daily cron job (`backend/cron/autoDelete.js`) removes users
  who registered more than 3 days ago and never completed payment.
- **Event passes:** generated as a PDF via PDFKit once a payment is verified,
  saved to `backend/passes/` and served through authenticated `/api/passes/my` (or the admin/user-specific route).

## Suggested Next Steps (see proposal's "Future Improvements")

- QR code check-in at the venue gate
- Email notifications on registration/payment
- Real payment gateway integration (SSLCommerz / bKash API)
- Mobile app companion
