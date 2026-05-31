import { redis } from '../config/redis';

const TTL = 60; // 60 seconds

export const cacheKey = (orgId: number, query: Record<string, any>) => {
  return `tasks:org:${orgId}:${JSON.stringify(query)}`;
};

export const getCached = async (key: string) => {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
};

export const setCache = async (key: string, data: any) => {
  await redis.set(key, JSON.stringify(data), 'EX', TTL);
};

// Invalidate all task list caches for an organization
export const invalidateTaskCache = async (orgId: number) => {
  const keys = await redis.keys(`tasks:org:${orgId}:*`);
  if (keys.length) await redis.del(...keys);
};
