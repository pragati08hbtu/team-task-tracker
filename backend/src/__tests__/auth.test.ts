import request from 'supertest';
import app from '../app';
import { prisma } from '../config/prisma';

// Mock prisma and redis
jest.mock('../config/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn(), create: jest.fn() },
    refreshToken: { findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
  },
}));
jest.mock('../config/redis', () => ({ redis: { get: jest.fn(), set: jest.fn(), keys: jest.fn().mockResolvedValue([]), del: jest.fn() } }));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Auth Endpoints', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('POST /api/auth/register', () => {
    it('returns 400 on invalid body', async () => {
      const res = await request(app).post('/api/auth/register').send({});
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('returns 409 if email exists', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test', email: 'test@test.com', password: 'pass123', role: 'MEMBER', organizationId: 1,
      });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe('EMAIL_ALREADY_EXISTS');
    });

    it('returns 201 on success', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (mockPrisma.user.create as jest.Mock).mockResolvedValue({ id: 1, name: 'Test', email: 'test@test.com', role: 'MEMBER', organizationId: 1, createdAt: new Date() });
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test', email: 'test@test.com', password: 'pass123', role: 'MEMBER', organizationId: 1,
      });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('test@test.com');
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns 401 on wrong email', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      const res = await request(app).post('/api/auth/login').send({ email: 'no@test.com', password: 'pass' });
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('INVALID_CREDENTIALS');
    });
  });
});
