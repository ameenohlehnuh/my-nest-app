import { Injectable } from '@nestjs/common';
import { IStudentRepository, Student } from './student.repository.interface';
import { CreateStudentDto } from '../dto/create-student.dto';

@Injectable()
export class InMemoryStudentRepository implements IStudentRepository {
  private students: Student[] = [
    { id: 1, studentId: '6510110001', name: 'John Doe', major: 'CPE' },
  ];

  findAll(): Student[] {
    return this.students;
  }

  findById(id: number): Student | undefined {
    return this.students.find((s) => s.id === id);
  }

  findByStudentId(studentId: string): Student | undefined {
    return this.students.find((s) => s.studentId === studentId);
  }

  create(createStudentDto: CreateStudentDto): Student {
    const maxId = this.students.reduce(
      (max, s) => (Number(s.id) > max ? Number(s.id) : max),
      0,
    );
    const newStudent: Student = {
      id: maxId + 1,
      ...createStudentDto,
    };
    this.students.push(newStudent);
    return newStudent;
  }
}