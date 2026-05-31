import request from 'supertest';
import app from '../app';
import { prisma } from '../config/prisma';
import jwt from 'jsonwebtoken';

jest.mock('../config/prisma', () => ({
  prisma: {
    task: { findFirst: jest.fn(), update: jest.fn() },
    user: { findUnique: jest.fn(), findFirst: jest.fn() },
    refreshToken: { findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
  },
}));
jest.mock('../config/redis', () => ({ redis: { get: jest.fn(), set: jest.fn(), keys: jest.fn().mockResolvedValue([]), del: jest.fn() } }));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const token = (userId: number, role: string, organizationId: number) =>
  jwt.sign({ userId, role, organizationId }, process.env.JWT_ACCESS_SECRET || 'access_secret', { expiresIn: '15m' });

describe('Task Status Transitions', () => {
  beforeEach(() => jest.clearAllMocks());

  const task = { id: 1, status: 'TODO', assigneeId: 1, organizationId: 1, assignee: { id: 1, name: 'User', email: 'u@t.com' } };

  it('allows TODO → IN_PROGRESS', async () => {
    (mockPrisma.task.findFirst as jest.Mock).mockResolvedValue(task);
    (mockPrisma.task.update as jest.Mock).mockResolvedValue({ ...task, status: 'IN_PROGRESS' });

    const res = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${token(1, 'MEMBER', 1)}`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('IN_PROGRESS');
  });

  it('rejects TODO → DONE (invalid transition)', async () => {
    (mockPrisma.task.findFirst as jest.Mock).mockResolvedValue(task);

    const res = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${token(1, 'MEMBER', 1)}`)
      .send({ status: 'DONE' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_TRANSITION');
  });

  it('rejects MEMBER who is not assignee', async () => {
    (mockPrisma.task.findFirst as jest.Mock).mockResolvedValue({ ...task, assigneeId: 99 });

    const res = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${token(1, 'MEMBER', 1)}`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });

  it('allows MANAGER to transition any task', async () => {
    (mockPrisma.task.findFirst as jest.Mock).mockResolvedValue({ ...task, assigneeId: 99 });
    (mockPrisma.task.update as jest.Mock).mockResolvedValue({ ...task, status: 'IN_PROGRESS' });

    const res = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${token(2, 'MANAGER', 1)}`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
  });

  it('allows BLOCKED from any active state', async () => {
    (mockPrisma.task.findFirst as jest.Mock).mockResolvedValue({ ...task, status: 'IN_REVIEW', assigneeId: 1 });
    (mockPrisma.task.update as jest.Mock).mockResolvedValue({ ...task, status: 'BLOCKED' });

    const res = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${token(1, 'MEMBER', 1)}`)
      .send({ status: 'BLOCKED' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('BLOCKED');
  });
});
