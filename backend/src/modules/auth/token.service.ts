import { prisma } from '../../config/prisma';

export const saveRefreshToken = async (userId: number, token: string) => {
  return prisma.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
};

export const revokeRefreshToken = async (token: string) => {
  await prisma.refreshToken.updateMany({
    where: { token },
    data: {
      revoked: true,
    },
  });
};
