import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/db/client';

beforeEach(async () => {
  await prisma.message.deleteMany();
  await prisma.buddy.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /auth/register', () => {
  it('maakt een gebruiker aan en geeft een JWT terug', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('alice');
  });

  it('geeft 409 als e-mail al bestaat', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'alice2', email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(409);
  });

  it('geeft 400 als wachtwoord te kort is', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'bob', email: 'bob@test.nl', password: 'kort' });

    expect(res.status).toBe(400);
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });
  });

  it('geeft JWT terug bij juiste gegevens', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('geeft 401 bij verkeerd wachtwoord', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@test.nl', password: 'FoutWachtwoord1' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('E-mail of wachtwoord klopt niet');
  });
});

describe('GET /users/me', () => {
  it('geeft gebruikersinfo terug met geldig token', async () => {
    const reg = await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('alice');
  });

  it('geeft 401 zonder token', async () => {
    const res = await request(app).get('/users/me');
    expect(res.status).toBe(401);
  });
});
