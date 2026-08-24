import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job, UnrecoverableError } from 'bullmq';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    const { studentId, email, courseId } = job.data;
    const attempt = job.attemptsMade + 1;

    console.log(`\n⏳ [Job: active] กำลังประมวลผล Job ID: ${job.id} (รอบที่ ${attempt}/${job.opts.attempts}) สำหรับ ${email}`);

    // -------------------------------------------------------------
    // กรณีที่ 1: Permanent Failure (ความล้มเหลวถาวร)
    // -------------------------------------------------------------
    // หากอีเมลไม่มี @ หรือใช้อีเมลต้องห้าม ให้ยกเลิกทันทีโดยไม่ Retry ซ้ำ
    if (!email || !email.includes('@') || email.includes('invalid')) {
      console.error(`🚫 [Permanent Failure] รูปแบบอีเมล "${email}" ไม่ถูกต้อง! ยกเลิกการประมวลผลทันที`);
      // UnrecoverableError จะบอก BullMQ ว่าไม่ต้อง Retry อีกต่อไป
      throw new UnrecoverableError(`Invalid email address: ${email}`);
    }

    // -------------------------------------------------------------
    // กรณีที่ 2: Transient Failure (ความล้มเหลวชั่วคราว)
    // -------------------------------------------------------------
    // จำลองสถานการณ์: 2 ครั้งแรกเชื่อมต่อ SMTP Server ไม่ได้ แล้วค่อยสำเร็จในครั้งที่ 3
    if (job.attemptsMade < 2) {
      console.warn(`⚠️ [Transient Failure] เชื่อมต่อ Mail Server ขัดข้อง (รอบที่ ${attempt})... เตรียม Retry`);
      throw new Error(`Connection timeout on attempt ${attempt}`);
    }

    // -------------------------------------------------------------
    // กรณีที่ 3: สำเร็จ (Success)
    // -------------------------------------------------------------
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log(`📧 [Mock Email Sent] ส่งอีเมลต้อนรับไปยัง ${email} สำเร็จ!`);

    return { deliveredTo: email, sentAt: new Date().toISOString() };
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(`✅ [Job: completed] Job ID: ${job.id} ส่งสำเร็จเรียบร้อย\n`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    console.error(`❌ [Job: failed] Job ID: ${job.id} ล้มเหลว (รอบที่ ${job.attemptsMade}/${job.opts.attempts}) - สาเหตุ: ${err.message}`);
  }
}