import { prisma } from '../../config/prisma';

export class AnalyticsService {
  static async getAnalytics(organizationId: number) {
    // Overdue task count per user
    const overdue: any[] = await prisma.$queryRaw`
      SELECT u.id as userId, u.name, COUNT(t.id) as overdueCount
      FROM User u
      LEFT JOIN Task t ON t.assigneeId = u.id
        AND t.dueDate < NOW()
        AND t.status NOT IN ('DONE')
        AND t.organizationId = ${organizationId}
      WHERE u.organizationId = ${organizationId}
      GROUP BY u.id, u.name
    `;

    // Average completion time (time from createdAt to updatedAt for DONE tasks)
    const avgCompletion: any[] = await prisma.$queryRaw`
      SELECT AVG(TIMESTAMPDIFF(HOUR, createdAt, updatedAt)) as avgHours
      FROM Task
      WHERE status = 'DONE' AND organizationId = ${organizationId}
    `;

    return {
      overdueTasksPerUser: overdue.map((r) => ({
        userId: r.userId,
        name: r.name,
        overdueCount: Number(r.overdueCount),
      })),
      avgCompletionTimeHours: Number(avgCompletion[0]?.avgHours) || 0,
    };
  }
}
