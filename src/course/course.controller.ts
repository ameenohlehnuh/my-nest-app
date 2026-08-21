import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { CourseService } from './course.service';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  create(@Body() body: { title: string; availableSeats: number }) {
    return this.courseService.create(body);
  }

  @Get()
  findAll() {
    return this.courseService.findAll();
  }

  @Post(':id/enroll-unsafe')
  enrollUnsafe(
    @Param('id') id: string,
    @Body('studentName') studentName: string,
  ) {
    return this.courseService.enrollSafe(+id, studentName);
  }
}