import { QueueEventsListener, QueueEventsHost, OnQueueEvent } from '@nestjs/bullmq';

@QueueEventsListener('email')
export class EmailQueueEvents extends QueueEventsHost {
  @OnQueueEvent('failed')
  onFailed({ jobId, failedReason }: { jobId: string; failedReason: string }) {
    console.error(`\n🚨 [Dead Letter / Permanent Failure Detected]`);
    console.error(`   Job ID: ${jobId}`);
    console.error(`   Reason: ${failedReason}`);
    console.error(`   Status: บันทึกข้อมูลลง Log/Database เพื่อให้ทีมงานเข้าตรวจสอบย้อนหลัง\n`);
  }
}