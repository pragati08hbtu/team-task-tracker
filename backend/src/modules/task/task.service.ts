import { cacheKey, getCached, invalidateTaskCache, setCache } from '../../utils/cache';

import { AppError } from '../../utils/AppError';
import { prisma } from '../../config/prisma';

const VALID_TRANSITIONS: Record<string, string[]> = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['IN_REVIEW', 'BLOCKED'],
  IN_REVIEW: ['DONE', 'BLOCKED'],
  DONE: [],
  BLOCKED: ['TODO'],
};

export class TaskService {
  static async create(data: any, organizationId: number) {
    if (data.assigneeId) {
      const assignee = await prisma.user.findFirst({ where: { id: data.assigneeId, organizationId } });
      if (!assignee) throw new AppError(400, 'INVALID_ASSIGNEE', 'Assignee not found in organization');
    }
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: new Date(data.dueDate),
        assigneeId: data.assigneeId || null,
        organizationId,
      },
    });
    await invalidateTaskCache(organizationId);
    return task;
  }

  static async getById(id: number, organizationId: number) {
    const task = await prisma.task.findFirst({
      where: { id, organizationId },
      include: { assignee: { select: { id: true, name: true, email: true } } },
    });
    if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
    return task;
  }

  static async update(id: number, data: any, organizationId: number) {
    await this.getById(id, organizationId);
    if (data.assigneeId) {
      const assignee = await prisma.user.findFirst({ where: { id: data.assigneeId, organizationId } });
      if (!assignee) throw new AppError(400, 'INVALID_ASSIGNEE', 'Assignee not found in organization');
    }
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.priority && { priority: data.priority }),
        ...(data.dueDate && { dueDate: new Date(data.dueDate) }),
        ...(data.assigneeId !== undefined && { assigneeId: data.assigneeId }),
      },
    });
    await invalidateTaskCache(organizationId);
    return task;
  }

  static async delete(id: number, organizationId: number) {
    await this.getById(id, organizationId);
    await prisma.task.delete({ where: { id } });
    await invalidateTaskCache(organizationId);
  }

  static async transitionStatus(
    id: number,
    newStatus: string,
    userId: number,
    userRole: string,
    organizationId: number,
  ) {
    const task = await this.getById(id, organizationId);

    if (task.assigneeId !== userId && userRole === 'MEMBER') {
      throw new AppError(403, 'FORBIDDEN', 'Only the assignee or a manager can change task status');
    }

    const allowed = VALID_TRANSITIONS[task.status];
    if (!allowed || !allowed.includes(newStatus)) {
      throw new AppError(400, 'INVALID_TRANSITION', `Cannot transition from ${task.status} to ${newStatus}`);
    }

    const updated = await prisma.task.update({ where: { id }, data: { status: newStatus as any } });
    await invalidateTaskCache(organizationId);
    return updated;
  }

  static async list(
    filters: { page: number; limit: number; status?: string; priority?: string; assigneeId?: number },
    organizationId: number,
  ) {
    const key = cacheKey(organizationId, filters);
    const cached = await getCached(key);
    if (cached) return cached;

    const where: any = { organizationId };
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.assigneeId) where.assigneeId = filters.assigneeId;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
        include: { assignee: { select: { id: true, name: true, email: true } } },
      }),
      prisma.task.count({ where }),
    ]);

    const result = {
      tasks,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    };
    await setCache(key, result);
    return result;
  }
}
