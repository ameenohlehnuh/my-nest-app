import { Module } from '@nestjs/common';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
//import { InMemoryStudentRepository } from './repositories/in-memory-student.repository';
//import { MockErrorStudentRepository } from './repositories/mock-error-student-repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from './entities/students.entity';
import { LockService } from '../common/lock.service';


@Module({
  imports: [TypeOrmModule.forFeature([Student])],
  controllers: [StudentsController],
  providers: [StudentsService, LockService],
})
export class StudentsModule {}
