import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity'; // Import Entity Class
import { CreateCourseDto } from './dto/create-course.dto';
import { LockService } from '../common/lock.service';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course) //  1. ใส่ Class Course (Entity)
    private readonly courseRepository: Repository<Course>, //  2. ระบุ Type เป็น Course
    private readonly lockService: LockService,
  ) {}

  async findAll(): Promise<Course[]>{
    return await this.courseRepository.find();
  }

  async create(createCourseDto: CreateCourseDto) {
    const newCourse = this.courseRepository.create(createCourseDto);
    return await this.courseRepository.save(newCourse);
  }

async enrollSafe(courseId: number, studentName: string) {
    const lockKey = `course:${courseId}`; // Namespaced key: lock:course:1

    // 1. ขอ Acquire Lock (กำหนด TTL 10 วินาที ป้องกัน Deadlock)
    const token = await this.lockService.acquireLock(lockKey, 10);

    if (!token) {
      // หากมี Request อื่นกำลังประมวลผลวิชานี้อยู่ (Mutual Exclusion)
      throw new ConflictException('ระบบกำลังประมวลผลการสมัครของคิวอื่นอยู่ กรุณาลองใหม่อีกครั้ง');
    }

    try {
      // 2. Critical Section: ดำเนินการตรวจสอบและตัดสต็อก
      const course = await this.courseRepository.findOneBy({ id: courseId });
      if (!course) throw new NotFoundException('ไม่พบรายวิชา');

      // จำลอง Latency
      await new Promise((resolve) => setTimeout(resolve, 100));

      if (course.availableSeats <= 0) {
        throw new BadRequestException('ที่นั่งเต็มแล้ว!');
      }

      course.availableSeats -= 1;
      await this.courseRepository.save(course);

      return {
        message: `${studentName} สมัครสำเร็จ!`,
        seatsLeft: course.availableSeats,
      };
    } finally {
      // 3. ปลด Lock ทุกครั้งผ่านบล็อก finally เสมอ 
      await this.lockService.releaseLock(lockKey, token);
    }
  }
}