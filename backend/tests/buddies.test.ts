import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/db/client';

let tokenA: string;
let tokenB: string;
let userBId: string;

beforeEach(async () => {
  await prisma.message.deleteMany();
  await prisma.buddy.deleteMany();
  await prisma.user.deleteMany();

  const regA = await request(app)
    .post('/auth/register')
    .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });
  tokenA = regA.body.token;

  const regB = await request(app)
    .post('/auth/register')
    .send({ username: 'bob', email: 'bob@test.nl', password: 'Password1' });
  tokenB = regB.body.token;
  userBId = regB.body.user.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /buddies', () => {
  it('maakt een pending buddy-verzoek aan', async () => {
    const res = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
  });

  it('geeft 409 bij dubbel verzoek', async () => {
    await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    expect(res.status).toBe(409);
  });
});

describe('PATCH /buddies/:id (accepteren)', () => {
  it('ontvanger kan accepteren', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .patch(`/buddies/${create.body.id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'accepted' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('accepted');
  });

  it('verzender kan niet accepteren', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .patch(`/buddies/${create.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'accepted' });

    expect(res.status).toBe(403);
  });
});

describe('POST /buddies/:id/messages', () => {
  it('verstuurt bericht in geaccepteerde koppeling', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });
    const buddyId = create.body.id;

    await request(app)
      .patch(`/buddies/${buddyId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'accepted' });

    const res = await request(app)
      .post(`/buddies/${buddyId}/messages`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ body: 'Hoi!', type: 'text' });

    expect(res.status).toBe(201);
    expect(res.body.body).toBe('Hoi!');
  });

  it('kan geen bericht sturen in pending koppeling', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .post(`/buddies/${create.body.id}/messages`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ body: 'Hoi!', type: 'text' });

    expect(res.status).toBe(403);
  });
});
