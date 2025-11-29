const express = require('express');
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
  createEvent,
  findEventById,
  updateEvent,
  deleteEvent,
  listEvents,
  findUserById
} = require('../store');

const { sendRegistrationEmail } = require('../utils/mailer');

const router = express.Router();

// GET /events - list
router.get('/events', (req, res) => {
  const events = listEvents();
  res.json(events);
});

// GET /events/:id - detail
router.get('/events/:id', (req, res) => {
  const ev = findEventById(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Event not found' });
  res.json(ev);
});

// POST /events - create (organizer only)
router.post('/events', authMiddleware, requireRole('organizer'), (req, res) => {
  const { title, description, date, time } = req.body;
  if (!title || !date) return res.status(400).json({ error: 'Missing fields' });

  const ev = createEvent({ title, description: description || '', date, time, organizerId: req.user.id });
  res.status(201).json(ev);
});

// PUT /events/:id - update (organizer only and must be owner)
router.put('/events/:id', authMiddleware, requireRole('organizer'), (req, res) => {
  const ev = findEventById(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Event not found' });
  if (ev.organizerId !== req.user.id) return res.status(403).json({ error: 'Not your event' });

  const allowed = ['title', 'description', 'date', 'time'];
  const patch = {};
  for (const k of allowed) if (k in req.body) patch[k] = req.body[k];

  const updated = updateEvent(ev.id, patch);
  res.json(updated);
});

// DELETE /events/:id - delete (organizer only and must be owner)
router.delete('/events/:id', authMiddleware, requireRole('organizer'), (req, res) => {
  const ev = findEventById(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Event not found' });
  if (ev.organizerId !== req.user.id) return res.status(403).json({ error: 'Not your event' });
  deleteEvent(ev.id);
  res.json({ ok: true });
});

// POST /events/:id/register - register attendee
router.post('/events/:id/register', authMiddleware, async (req, res) => {
  const ev = findEventById(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Event not found' });

  const userId = req.user.id;

  if (ev.participants.includes(userId)) return res.status(409).json({ error: 'Already registered' });

  ev.participants.push(userId);

  // send email asynchronously to attendee
  (async () => {
    try {
      const user = findUserById(userId);
      await sendRegistrationEmail({
        to: user.email,
        subject: `Registered: ${ev.title}`,
        text: `You have been registered for ${ev.title} on ${ev.date}`,
        html: `<p>You have been registered for <b>${ev.title}</b> on ${ev.date}</p>`
      });
    } catch (err) {
      console.error('Email error:', err?.message || err);
    }
  })();

  res.json({ ok: true, eventId: ev.id });
});

module.exports = router;
