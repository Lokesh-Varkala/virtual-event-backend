// store.js

// Use built-in crypto UUID generator (no ESM issues, no uuid package needed)
const { randomUUID } = require('crypto');

// In-memory data stores
const users = [];
const events = [];

/*
User object shape:
{
  id: uuid,
  username,
  email,
  passwordHash,
  role: 'organizer' | 'attendee'
}

Event object shape:
{
  id: uuid,
  title,
  description,
  date,
  time,
  organizerId,
  participants: [],
  createdAt
}
*/

// -------------------- USERS --------------------

function createUser({ username, email, passwordHash, role = 'attendee' }) {
  const user = {
    id: randomUUID(),
    username,
    email,
    passwordHash,
    role
  };

  users.push(user);
  return user;
}

function findUserByUsername(username) {
  return users.find((u) => u.username === username);
}

function findUserById(id) {
  return users.find((u) => u.id === id);
}

// -------------------- EVENTS --------------------

function createEvent({ title, description, date, time, organizerId }) {
  const event = {
    id: randomUUID(),
    title,
    description,
    date,
    time: time || null,
    organizerId,
    participants: [],
    createdAt: new Date().toISOString()
  };

  events.push(event);
  return event;
}

function findEventById(id) {
  return events.find((e) => e.id === id);
}

function updateEvent(id, patch) {
  const ev = findEventById(id);
  if (!ev) return null;

  Object.assign(ev, patch);
  return ev;
}

function deleteEvent(id) {
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) return false;

  events.splice(index, 1);
  return true;
}

function listEvents() {
  return events;
}

// -------------------- EXPORTS --------------------

module.exports = {
  users,
  events,
  createUser,
  findUserByUsername,
  findUserById,
  createEvent,
  findEventById,
  updateEvent,
  deleteEvent,
  listEvents
};
