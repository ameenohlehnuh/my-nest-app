import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { IStudentRepository } from './student.repository.interface';
import { CreateStudentDto } from '../dto/create-student.dto';

@Injectable()
export class MockErrorStudentRepository implements IStudentRepository {
  findAll(): any[] {
    // จำลองกรณี Database ล่ม
    throw new InternalServerErrorException('Database connection failed! (Mock Error)');
  }

  findById(id: number): any {
    throw new InternalServerErrorException('Database read timeout! (Mock Error)');
  }

  findByStudentId(studentId: string): any {
    throw new InternalServerErrorException('Database connection failed! (Mock Error)');
  }

  create(createStudentDto: CreateStudentDto): any {
    throw new InternalServerErrorException('Cannot write to Database! (Mock Error)');
  }
}