const request = require('supertest');
const app = require('../server');
const { users } = require('../store');

beforeEach(() => {
  // clear in-memory store
  users.length = 0;
});

describe('Auth', () => {
  test('register and login flow', async () => {
    const registerRes = await request(app).post('/api/register').send({
      username: 'bob',
      email: 'bob@example.com',
      password: 'pass123'
    });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body).toHaveProperty('token');

    const loginRes = await request(app).post('/api/login').send({
      username: 'bob',
      password: 'pass123'
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty('token');
  });

  test('duplicate username', async () => {
    await request(app).post('/api/register').send({
      username: 'bob',
      email: 'bob@example.com',
      password: 'p'
    });
    const res = await request(app).post('/api/register').send({
      username: 'bob',
      email: 'b2@example.com',
      password: 'p'
    });
    expect(res.status).toBe(409);
  });
});
