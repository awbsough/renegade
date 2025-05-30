import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType;

export async function initializeRedis(): Promise<RedisClientType> {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    
    redisClient = createClient({
      url: redisUrl,
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('Redis client connected');
    });

    redisClient.on('ready', () => {
      console.log('Redis client ready');
    });

    await redisClient.connect();
    
    // Test the connection
    await redisClient.ping();
    
    console.log('Redis connection established successfully');
    return redisClient;
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    throw error;
  }
}

export function getRedis(): RedisClientType {
  if (!redisClient) {
    throw new Error('Redis not initialized. Call initializeRedis() first.');
  }
  return redisClient;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    console.log('Redis connection closed');
  }
}

// Helper functions for BBS-specific Redis operations

export async function setTerminalSession(sessionId: string, data: any, ttl: number = 3600): Promise<void> {
  const redis = getRedis();
  await redis.setEx(`terminal:session:${sessionId}`, ttl, JSON.stringify(data));
}

export async function getTerminalSession(sessionId: string): Promise<any> {
  const redis = getRedis();
  const data = await redis.get(`terminal:session:${sessionId}`);
  return data ? JSON.parse(data) : null;
}

export async function deleteTerminalSession(sessionId: string): Promise<void> {
  const redis = getRedis();
  await redis.del(`terminal:session:${sessionId}`);
}

export async function setUserOnline(userId: string, sessionId: string): Promise<void> {
  const redis = getRedis();
  await redis.setEx(`user:online:${userId}`, 3600, sessionId);
  await redis.sAdd('users:online', userId);
}

export async function setUserOffline(userId: string): Promise<void> {
  const redis = getRedis();
  await redis.del(`user:online:${userId}`);
  await redis.sRem('users:online', userId);
}

export async function getOnlineUsers(): Promise<string[]> {
  const redis = getRedis();
  return await redis.sMembers('users:online');
}

export async function cacheAnsiScreen(screenId: string, content: string, ttl: number = 86400): Promise<void> {
  const redis = getRedis();
  await redis.setEx(`ansi:screen:${screenId}`, ttl, content);
}

export async function getCachedAnsiScreen(screenId: string): Promise<string | null> {
  const redis = getRedis();
  return await redis.get(`ansi:screen:${screenId}`);
} 