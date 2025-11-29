const request = require('supertest');
const app = require('../server');
const { users, events } = require('../store');

beforeEach(() => {
  users.length = 0;
  events.length = 0;
});

describe('Events', () => {
  test('organizer can create event and attendee register', async () => {
    // create organizer
    const r1 = await request(app).post('/api/register').send({
      username: 'org',
      email: 'org@example.com',
      password: 'pass',
      role: 'organizer'
    });
    const orgToken = r1.body.token;

    // create attendee
    const r2 = await request(app).post('/api/register').send({
      username: 'att',
      email: 'att@example.com',
      password: 'pass'
    });
    const attToken = r2.body.token;

    // create event
    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${orgToken}`)
      .send({ title: 'Meetup', date: '2025-01-01' });

    expect(evRes.status).toBe(201);
    const eventId = evRes.body.id;

    // attendee registers
    const reg = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attToken}`)
      .send();

    expect(reg.status).toBe(200);
    expect(reg.body.ok).toBe(true);
  });

  test('non-organizer cannot create event', async () => {
    const r = await request(app).post('/api/register').send({
      username: 'u1',
      email: 'u1@example.com',
      password: 'p'
    });
    const token = r.body.token;

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'x', date: '2025-01-01' });

    expect(res.status).toBe(403);
  });
});
