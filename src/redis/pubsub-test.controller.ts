import { Controller, Post, Body } from '@nestjs/common';
import { PubSubTestService } from './pubsub-test.service';

@Controller('pubsub-test')
export class PubSubTestController {
  constructor(private readonly pubSubTestService: PubSubTestService) {}

  @Post('send')
  async sendMessage(@Body('message') message: string) {
    await this.pubSubTestService.sendTestMessage(message || 'Hello from NestJS!');
    return { status: 'Message sent successfully' };
  }
}