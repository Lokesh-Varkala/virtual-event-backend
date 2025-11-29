
# Virtual Events Backend (In-memory)

Simple Node.js + Express backend for virtual event management saved in-memory.

Features:
- User registration & login (bcrypt + JWT)
- Organizer role to create/update/delete events
- Attendee registration for events
- Email notifications on registration (async)
- RESTful API endpoints

## Setup
1. Clone repo
2. `npm install`
3. Copy `.env.example` to `.env` and fill in secrets (SMTP optional)
4. Run server: `npm start` (or `npm run dev`)
5. Run tests: `npm test`

## API (basic)
- `POST /api/register` { username, email, password, role? } -> creates user
- `POST /api/login` { username, password } -> returns token
- `GET /api/events` -> list events
- `GET /api/events/:id` -> event detail
- `POST /api/events` (organizer) -> create event (Auth header required)
- `PUT /api/events/:id` (organizer owner) -> update event
- `DELETE /api/events/:id` (organizer owner) -> delete event
- `POST /api/events/:id/register` (auth) -> register attendee (async email sent)

## Notes
- Data is stored in memory (store.js). Restarting server resets data.
- Email sending uses nodemailer; if SMTP is not configured, sending falls back to console log.
- Tests mock actual email transport by not requiring SMTP.

## License
MIT
