const request = require('supertest');
const app = require('../app');

describe('POST /auth/login', () => {
  beforeEach(() => {
    process.env.AUTH_USER = 'testuser';
    process.env.AUTH_PASSWORD = 'testpass';
    process.env.JWT_SECRET = 'test-secret';
  });

  afterEach(() => {
    delete process.env.AUTH_USER;
    delete process.env.AUTH_PASSWORD;
    delete process.env.JWT_SECRET;
  });

  test('retorna 200 y un token JWT con credenciales válidas', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'testuser', password: 'testpass' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(typeof res.body.token).toBe('string');
    const parts = res.body.token.split('.');
    expect(parts).toHaveLength(3);
  });

  test('retorna 401 con contraseña incorrecta', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'testuser', password: 'wrongpass' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  test('retorna 401 con usuario incorrecto', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'hacker', password: 'testpass' });

    expect(res.status).toBe(401);
  });

  test('retorna 400 si falta el campo username', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ password: 'testpass' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/username/i);
  });

  test('retorna 400 si falta el campo password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'testuser' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/password/i);
  });

  test('retorna 400 si el body está vacío', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({});

    expect(res.status).toBe(400);
  });

  test('incluye un campo message en la respuesta exitosa', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'testuser', password: 'testpass' });

    expect(res.body.message).toBeDefined();
  });
});
