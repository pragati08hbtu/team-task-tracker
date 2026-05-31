import { generateAccessToken, generateRefreshToken } from '../../utils/jwt';
import { revokeRefreshToken, saveRefreshToken } from './token.service';

import { AppError } from '../../utils/AppError';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/prisma';

export class AuthService {
  static async register(data: { name: string; email: string; password: string; role: string; organizationId: number }) {
    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'Email already registered');

    const password = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password,
        role: data.role as any,
        organizationId: data.organizationId,
      },
      select: { id: true, name: true, email: true, role: true, organizationId: true, createdAt: true },
    });
    return user;
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');

    const accessToken = generateAccessToken(user.id, user.role, user.organizationId);
    const refreshToken = generateRefreshToken(user.id);
    await saveRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  }

  static async refresh(refreshToken: string) {
    const stored = await prisma.refreshToken.findFirst({ where: { token: refreshToken, revoked: false } });
    if (!stored) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token');

    let payload: any;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!);
    } catch {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) throw new AppError(401, 'USER_NOT_FOUND', 'User not found');

    await revokeRefreshToken(refreshToken);
    const newAccessToken = generateAccessToken(user.id, user.role, user.organizationId);
    const newRefreshToken = generateRefreshToken(user.id);
    await saveRefreshToken(user.id, newRefreshToken);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }
}
