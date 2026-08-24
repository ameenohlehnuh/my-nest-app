import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class PubSubTestService implements OnModuleInit {
  constructor(
    @Inject('REDIS_PUBLISHER') private readonly publisher: Redis, 
    @Inject('REDIS_SUBSCRIBER') private readonly subscriber: Redis, 
  ) {}

  onModuleInit() {
    this.subscriber.subscribe('test.channel', (err, count) => {
      if (err) {
        console.error('Failed to subscribe:', err);
      } else {
        console.log(`📡 [Subscriber] Listening on channel "test.channel" (Total: ${count})`);
      }
    });

    this.subscriber.on('message', (channel, message) => {
      console.log(`[Subscriber Received] Channel: "${channel}" | Message: ${message}`);
    });
  }

  async sendTestMessage(msg: string) {
    const payload = JSON.stringify({ text: msg, sentAt: new Date().toISOString() });
    await this.publisher.publish('test.channel', payload);
    console.log(`[Publisher Sent] Published to "test.channel":`, payload);
  }
}