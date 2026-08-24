import { Module } from '@nestjs/common';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
//import { InMemoryStudentRepository } from './repositories/in-memory-student.repository';
//import { MockErrorStudentRepository } from './repositories/mock-error-student-repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from './entities/students.entity';
import { LockService } from '../common/lock.service';
import { NotificationService } from '../notifications/notification.service';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [TypeOrmModule.forFeature([Student])
,EmailModule],
  controllers: [StudentsController],
  providers: [StudentsService, LockService, NotificationService],
})
export class StudentsModule {}
