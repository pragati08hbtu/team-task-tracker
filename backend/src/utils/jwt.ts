import jwt from 'jsonwebtoken';

export const generateAccessToken = (userId: number, role: string, organizationId: number) => {
  return jwt.sign({ userId, role, organizationId }, process.env.JWT_ACCESS_SECRET!, { expiresIn: '15m' });
};

export const generateRefreshToken = (userId: number) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
};
