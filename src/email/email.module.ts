import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { EmailProcessor } from './email.processor';
import { EmailQueueEvents } from './email-queue.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'email',
    }),
    // นำคิว email ไปผูกกับ Dashboard
    BullBoardModule.forFeature({
      name: 'email',
      adapter: BullMQAdapter,
    }),
  ],
  providers: [EmailProcessor, EmailQueueEvents],
  exports: [BullModule],
})
export class EmailModule {}