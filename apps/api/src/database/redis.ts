import { createClient } from 'redis';
import { Logger } from '@nestjs/common';

export interface RedisClient {
  client: ReturnType<typeof createClient>;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  set(key: string, value: string, exSeconds?: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;
  push(key: string, value: string): Promise<number>;
  pop(key: string): Promise<string | null>;
  range(key: string, start: number, stop: number): Promise<string[]>;
}

export function createRedisClient(
  host: string,
  port: number,
  password?: string,
): RedisClient {
  const logger = new Logger('RedisClient');

  const client = createClient({
    host,
    port,
    password: password || undefined,
    socket: {
      reconnectStrategy: (retries) => Math.min(retries * 50, 500),
    },
  } as any);

  return {
    client,
    async connect() {
      try {
        await client.connect();
        logger.log(`Connected to Redis at ${host}:${port}`);
      } catch (error) {
        logger.error(`Failed to connect to Redis: ${error.message}`);
        throw error;
      }
    },
    async disconnect() {
      await client.quit();
      logger.log('Disconnected from Redis');
    },
    async set(key: string, value: string, exSeconds?: number) {
      if (exSeconds) {
        await client.setEx(key, exSeconds, value);
      } else {
        await client.set(key, value);
      }
    },
    async get(key: string) {
      return await client.get(key);
    },
    async del(key: string) {
      await client.del(key);
    },
    async push(key: string, value: string) {
      return await client.rPush(key, value);
    },
    async pop(key: string) {
      return await client.lPop(key);
    },
    async range(key: string, start: number, stop: number) {
      return await client.lRange(key, start, stop);
    },
  };
}
