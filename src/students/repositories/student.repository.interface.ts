import { CreateStudentDto } from '../dto/create-student.dto';

export interface Student {
  id: number;
  studentId: string;
  name: string;
  major: string;
}
export interface IStudentRepository {
  findAll(): Student[];
  findById(id: number): Student | undefined;
  findByStudentId(studentId: string): Student | undefined;
  create(createStudentDto: CreateStudentDto): Student;
}