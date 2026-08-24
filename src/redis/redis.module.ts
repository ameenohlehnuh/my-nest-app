import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';
import { PubSubTestService } from './pubsub-test.service';
import { PubSubTestController } from './pubsub-test.controller';

export const REDIS_CLIENT = 'REDIS_CLIENT'
export const REDIS_PUBLISHER = 'REDIS_PUBLISHER';
export const REDIS_SUBSCRIBER = 'REDIS_SUBSCRIBER';

@Global()
@Module({
  controllers: [PubSubTestController],
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        return new Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: Number(process.env.REDIS_PORT) || 6379,
        })
      }
    },

    {
      provide: REDIS_PUBLISHER,
      useFactory: () => {
        return new Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379', 10),
        });
      },
    },
    {
      provide: REDIS_SUBSCRIBER,
      useFactory: () => {
        return new Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379',10),
        });
      },
    },
    PubSubTestService,
  ],
  exports: [REDIS_CLIENT,REDIS_PUBLISHER, REDIS_SUBSCRIBER, PubSubTestService],
})
export class RedisModule {}