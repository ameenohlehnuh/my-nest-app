import { CreateCourseDto } from "../../course/dto/create-course.dto";

export interface CourseModel {
  title: string;
  availableSeats: number;
}

export interface IsCourseRepository {
  findAll(): CourseModel[];
  findById(id: number): CourseModel | undefined;
  create(createCourseDto: CreateCourseDto): CourseModel;
}