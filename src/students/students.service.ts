import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { InjectRepository } from '@nestjs/typeorm';
//import type { IStudentRepository } from './repositories/student.repository.interface';
import { Student } from './entities/students.entity';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { LockService } from '../common/lock.service';
import { REDIS_PUBLISHER } from '../redis/redis.module';
import { EnrollmentCreatedEvent } from './events/enrollment-created.event';

@Injectable()
export class StudentsService {
    constructor(
        @InjectRepository(Student)
        private readonly studentRepository: Repository<Student>,

        @Inject(REDIS_PUBLISHER)
        private readonly redis: Redis,
        private readonly lockService: LockService,
    ) { }

    // Part 6: Distributed Lock ป้องกันการประมวลผลงานซ้ำ
    async processGraduationReport(studentId: number) {
        const lockKey = `student:report:${studentId}`;

        // 1. ขอ Acquire Lock (TTL 10 วินาที ป้องกัน Deadlock)
        const token = await this.lockService.acquireLock(lockKey, 10);
        if (!token) {
            // หากมี Request อื่นกำลังประมวลผลงานนี้อยู่
            throw new ConflictException('ระบบกำลังประมวลผลงานนี้อยู่ กรุณาอย่าส่งคำขอซ้ำ');
        }

        try {
            console.log(`💼 [Job Started] กำลังประมวลผลรายงานสำเร็จการศึกษาของ ID: ${studentId}...`);

            // จำลองการทำงานของ Job ที่ใช้เวลา 2 วินาที
            await new Promise((resolve) => setTimeout(resolve, 2000));

            console.log(`✅ [Job Done] สร้างรายงานของ ID: ${studentId} เสร็จสมบูรณ์`);
            return {
                success: true,
                message: `สร้างรายงานสำเร็จการศึกษาของนักศึกษา ID ${studentId} เรียบร้อยแล้ว`,
            };
        } finally {
            // 2. ปลด Lock เสมอใน finally block เมื่อทำงานเสร็จ
            await this.lockService.releaseLock(lockKey, token);
        }
    }


    async findAll(): Promise<Student[]> {
        return await this.studentRepository.find();
    }

    // Part 2: ปรับฟังก์ชัน findOne ให้เป็น Cache-Aside Pattern
    async findOne(id: number): Promise<Student> {
        // Key Naming Convention: namespace:entity:id 
        const cacheKey = `app:student:${id}`;

        // Step 1: ตรวจสอบใน Redis
        const cachedData = await this.redis.get(cacheKey);
        if (cachedData) {
            console.log(`⚡ [Cache HIT] ดึงข้อมูล ID: ${id} จาก Redis ทันที`);
            return JSON.parse(cachedData);
        }

        // Step 2: Cache Miss -> ไปดึงจาก PostgreSQL
        console.log(`🐢 [Cache MISS] ยิง Query ไปหา PostgreSQL เพื่อหา ID: ${id}`);
        const student = await this.studentRepository.findOneBy({ id });
        if (!student) {
            throw new NotFoundException(`Student with ID ${id} not found`);
        }

        // Step 3: นำผลลัพธ์ไปเก็บลง Redis พร้อม TTL 300 วินาที (5 นาที)
        await this.redis.set(cacheKey, JSON.stringify(student), 'EX', 300);

        return student;
    }

    async create(createStudentDto: CreateStudentDto): Promise<Student> {
        const isExist = await this.studentRepository.findOneBy(
            {
                studentId: createStudentDto.studentId,
            }
        );
        if (isExist) {
            throw new ConflictException(`Student with ID ${createStudentDto.studentId} already exists`);
        }
        const newStudent = this.studentRepository.create(createStudentDto);
        return await this.studentRepository.save(createStudentDto);
    }

    // Part 3: Invalidation เมื่อมีการแก้ไขข้อมูล
    async update(id: number, updateData: Partial<Student>): Promise<Student> {
        // 1. ตรวจสอบว่ามีข้อมูลนักศึกษาอยู่ใน DB หรือไม่
        const student = await this.studentRepository.findOneBy({ id });
        if (!student) {
            throw new NotFoundException(`Student with ID ${id} not found`);
        }

        // 2. อัปเดตข้อมูลลงฐานข้อมูล PostgreSQL
        Object.assign(student, updateData);
        const updatedStudent = await this.studentRepository.save(student);

        // 3. Invalidate Cache: ลบคีย์ใน Redis ทิ้งทันที 
        const cacheKey = `app:student:${id}`;
        await this.redis.del(cacheKey);
        console.log(`🗑️ [Cache Invalidation] ลบแคชคีย์ ${cacheKey} ออกจาก Redis เรียบร้อย`);

        return updatedStudent;
    }

    // 1. แบบ Unsafe: ไม่มีการ Lock (ทุกคนแย่งกันยิงลง DB ตอนแคชหมดอายุ)
    async getReportUnsafe() {
        const cacheKey = 'app:student:report';

        // เช็คแคช
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached);
        }

        // เมื่อแคช Miss -> จำลองการ Query หนัก (หน่วงเวลา 500ms)
        console.log('💥 [DB OVERLOAD] กำลังประมวลผล Query หนักลง PostgreSQL...');
        await new Promise((resolve) => setTimeout(resolve, 500));
        const count = await this.studentRepository.count();
        const result = { totalStudents: count, generatedAt: new Date().toISOString() };

        // ตั้ง TTL สั้นมาก 2 วินาที เพื่อให้หมดอายุไวๆ สำหรับทดสอบ
        await this.redis.set(cacheKey, JSON.stringify(result), 'EX', 2);

        return result;
    }

    // 2. แบบ Safe: แก้ด้วย Lock-Based Approach 
    async getReportSafe(): Promise<any> {
        const cacheKey = 'app:student:report';
        const lockKey = 'lock:report';

        // Step 1: เช็คแคช
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached);
        }

        // Step 2: พยายาม Acquire Lock ด้วยคำสั่ง SET ... EX ... NX
        const lockAcquired = await this.redis.set(lockKey, '1', 'EX', 5, 'NX');

        if (lockAcquired === 'OK') {
            try {
                // มีผู้ชนะเพียง 1 เดียวที่ได้รับสิทธิ์ไป Query DB
                console.log('🏆 [Lock Winner] เข้าไป Query DB และสร้างแคชใหม่...');
                await new Promise((resolve) => setTimeout(resolve, 500));
                const count = await this.studentRepository.count();
                const result = { totalStudents: count, generatedAt: new Date().toISOString() };

                await this.redis.set(cacheKey, JSON.stringify(result), 'EX', 10);
                return result;
            } finally {
                // ปลด Lock เมื่อทำเสร็จ
                await this.redis.del(lockKey);
            }
        } else {
            // Step 3: คำขออื่นๆ ที่ไม่ได้ Lock ให้รอ 100ms แล้ววนกลับมาอ่านแคชใหม่ (Retry)
            console.log('⏳ [Waiting] ติด Lock! กำลังรอผู้ชนะสร้างแคช...');
            await new Promise((resolve) => setTimeout(resolve, 100));
            return this.getReportSafe();
        }
    }

    // 1. แบบ Non-Atomic: เกิด Lost Updates / Race Condition 
    async incrementViewUnsafe(id: number) {
        const key = `app:student:${id}:views`;

        // Step 1: Read
        const views = await this.redis.get(key);
        const count = parseInt(views || '0', 10);

        // จำลองช่วงว่างเวลาประมวลผล (ทำให้เกิด Race Condition)
        await new Promise((r) => setTimeout(r, 20));

        // Step 2 & 3: Modify & Write
        const newCount = count + 1;
        await this.redis.set(key, newCount.toString());

        return { views: newCount };
    }

    // 2. แบบ Atomic Operation: ใช้คำสั่ง INCR
    async incrementViewSafe(id: number) {
        const key = `app:student:${id}:views`;

        // INCR เป็น Atomic Command คำนวณเบ็ดเสร็จในคำสั่งเดียวบน Redis Single-Thread
        const newCount = await this.redis.incr(key);

        return { views: newCount };
    }
    // Publish เหตุการณ์การสมัครเข้าหลักสูตร (enrollment.created)
    async enrollCourse(studentId: number, courseId: number) {
        // 1. ตรวจสอบว่ามีนักศึกษาคนนี้อยู่จริงหรือไม่
        const student = await this.studentRepository.findOneBy({ id: studentId });
        if (!student) {
            throw new NotFoundException(`Student with ID ${studentId} not found`);
        }

        // 2. ออกแบบ Event Payload ตาม Schema ที่กำหนด
        const eventPayload: EnrollmentCreatedEvent = {
            studentId: student.id,
            courseId: courseId,
            email: `student_${student.id}@psu.ac.th`,
            enrolledAt: new Date().toISOString(),
        };

        // 3. Publish ข้อมูลออกไปยัง Redis Channel "enrollment.created"
        await this.redis.publish('enrollment.created', JSON.stringify(eventPayload));
        console.log('🚀 [StudentsService] Event published to "enrollment.created":', eventPayload);

        return {
            success: true,
            message: `Student ${studentId} enrolled in course ${courseId} successfully`,
            data: eventPayload,
        };
    }
    
}