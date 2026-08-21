import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import Redis from 'ioredis';

@Injectable()
export class LockService {
  constructor(
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
  ) {}

  /**
   * ขอ Acquire Distributed Lock 
   * @param key ชื่อ key สำหรับล็อก เช่น course:1
   * @param ttlSeconds กำหนดเวลาหมดอายุของล็อก (ป้องกัน Deadlock)
   * @returns Lock token ถ้าสำเร็จ หรือ null ถ้ามีคนอื่นถือล็อกอยู่
   */
  async acquireLock(key: string, ttlSeconds: number = 10): Promise<string | null> {
    const lockKey = `lock:${key}`; 
    const token = randomUUID();

   
    const result = await this.redis.set(lockKey, token, 'EX', ttlSeconds, 'NX');
    return result === 'OK' ? token : null;
  }

  /**
   * ปลด Release Distributed Lock 
   * ใช้ Lua Script เพื่อตรวจสอบ token และลบแบบ Atomic
   */
  async releaseLock(key: string, token: string): Promise<boolean> {
    const lockKey = `lock:${key}`;

    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;

    const result = await this.redis.eval(script, 1, lockKey, token);
    return result === 1;
  }
}