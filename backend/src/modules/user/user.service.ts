import { AppError } from '../../utils/AppError';
import { prisma } from '../../config/prisma';

const SELECT = { id: true, name: true, email: true, role: true, organizationId: true, createdAt: true };

export class UserService {
  static async list(organizationId: number) {
    return prisma.user.findMany({ where: { organizationId }, select: SELECT });
  }

  static async getById(id: number, organizationId: number) {
    const user = await prisma.user.findFirst({ where: { id, organizationId }, select: SELECT });
    if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
    return user;
  }

  static async update(id: number, data: { name?: string; role?: string }, organizationId: number) {
    await this.getById(id, organizationId);
    return prisma.user.update({ where: { id }, data: data as any, select: SELECT });
  }

  static async delete(id: number, organizationId: number) {
    await this.getById(id, organizationId);
    return prisma.user.delete({ where: { id } });
  }
}
