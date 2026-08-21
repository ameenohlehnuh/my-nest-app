import { Controller, Get, Query, Inject} from '@nestjs/common';
import { AppService } from './app.service';
import Redis from 'ioredis';

@Controller()
export class AppController {
  constructor(
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis) {}

  // ใช้คำสั่ง SET ของ Redis พร้อมกำหนด TTL 60 วินาที
  @Get('test-set')
  async testSet(
    @Query('key') key: string,
    @Query('value') value: string, 
  ) {
    await this.redis.set(key, value, 'EX', 60);
    return { message: `บันทึกคีย์ "${key}" ค่า "${value}" ลง Redis สำเร็จ (TTL 60s)`};
  }

  @Get('test-get')
  async testGet(@Query('key') key: string) {
    // ใช้คำสั่ง GET ของ Redis
    const value = await this.redis.get(key);
    return { key, value: value || 'ไม่พบข้อมูลใน Redis' };
  }
}
