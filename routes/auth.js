const express = require('express');
const bcrypt = require('bcrypt');
const { createUser, findUserByUsername } = require('../store');
const { generateToken } = require('../middleware/auth');
const { sendRegistrationEmail } = require('../utils/mailer');
const router = express.Router();

const SALT_ROUNDS = 10;

router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    if (findUserByUsername(username)) return res.status(409).json({ error: 'Username exists' });

    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = createUser({ username, email, passwordHash: hash, role: role === 'organizer' ? 'organizer' : 'attendee' });

    // send email asynchronously
    (async () => {
      try {
        await sendRegistrationEmail({
          to: user.email,
          subject: 'Welcome to Virtual Events',
          text: `Hi ${user.username}, welcome!`,
          html: `<p>Hi ${user.username}, welcome!</p>`
        });
      } catch (err) {
        console.error('Email error:', err?.message || err);
      }
    })();

    const token = generateToken(user);
    res.status(201).json({ id: user.id, username: user.username, email: user.email, role: user.role, token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    const user = findUserByUsername(username);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken(user);
    res.json({ id: user.id, username: user.username, email: user.email, role: user.role, token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
