import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import Redis from 'ioredis';
import { Queue } from 'bullmq';

@Injectable()
export class NotificationService implements OnModuleInit {
    constructor(
        @Inject('REDIS_SUBSCRIBER') private readonly subscriber: Redis,
        @InjectQueue('email') private readonly emailQueue: Queue,
    ) { }

    onModuleInit() {
        this.subscriber.subscribe('enrollment.created', (err, count) => {
            if (err) {
                console.error('❌ Failed to subscribe to enrollment.created:', err);
            } else {
                console.log(`📡 [NotificationService] Subscribed to "enrollment.created" (Channels: ${count})`);
            }
        });

        this.subscriber.on('message', async (channel, message) => {
            if (channel === 'enrollment.created') {
                const payload = JSON.parse(message);
                console.log('📩 [NotificationService Received] Enrollment Event:', payload);

                const job = await this.emailQueue.add('welcome-email', payload, {
                    attempts: 3, // พยายามส่งสูงสุด 3 ครั้ง (1 ครั้งแรก + 2 ครั้ง retry)
                    backoff: {
                        type: 'exponential', // เพิ่มระยะเวลารอแบบทวีคูณ
                        delay: 2000,         // เริ่มรอที่ 2 วินาที (2s, 4s)
                    },
                    removeOnComplete: false, // เก็บประวัติไว้ดูผล
                    removeOnFail: false,
                });
            }
        });
    }
}