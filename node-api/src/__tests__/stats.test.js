const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');

const TEST_SECRET = 'test-secret';

function makeToken(expiresIn = '1h') {
  return jwt.sign({ sub: 'testuser' }, TEST_SECRET, { expiresIn });
}

const validPayload = {
  Q: [[1, 0], [0, 1]],
  R: [[2, 3], [0, 4]],
};

describe('POST /api/stats', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    delete process.env.JWT_SECRET;
  });

  test('retorna 401 si no se envía el token', async () => {
    const res = await request(app)
      .post('/api/stats')
      .send(validPayload);

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  test('retorna 401 si el token tiene formato incorrecto', async () => {
    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', 'NotBearer token')
      .send(validPayload);

    expect(res.status).toBe(401);
  });

  test('retorna 401 si el token está firmado con otro secreto', async () => {
    const badToken = jwt.sign({ sub: 'testuser' }, 'wrong-secret', { expiresIn: '1h' });

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${badToken}`)
      .send(validPayload);

    expect(res.status).toBe(401);
  });

  test('retorna 401 si el token está expirado', async () => {
    const expiredToken = jwt.sign(
      { sub: 'testuser', exp: Math.floor(Date.now() / 1000) - 10 },
      TEST_SECRET
    );

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${expiredToken}`)
      .send(validPayload);

    expect(res.status).toBe(401);
  });

  test('retorna 200 con estadísticas para payload válido y token correcto', async () => {
    const token = makeToken();

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${token}`)
      .send(validPayload);

    expect(res.status).toBe(200);
    expect(res.body.max).toBeDefined();
    expect(res.body.min).toBeDefined();
    expect(res.body.average).toBeDefined();
    expect(res.body.sum).toBeDefined();
    expect(typeof res.body.isDiagonal).toBe('boolean');
  });

  test('los valores estadísticos son correctos para el payload de prueba', async () => {
    const token = makeToken();

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${token}`)
      .send(validPayload);

    expect(res.body.max).toBe(4);
    expect(res.body.min).toBe(0);
    expect(res.body.sum).toBeCloseTo(11, 5);
  });

  test('retorna 400 si falta Q en el payload', async () => {
    const token = makeToken();

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${token}`)
      .send({ R: validPayload.R });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Q/);
  });

  test('retorna 400 si falta R en el payload', async () => {
    const token = makeToken();

    const res = await request(app)
      .post('/api/stats')
      .set('Authorization', `Bearer ${token}`)
      .send({ Q: validPayload.Q });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/R/);
  });
});
