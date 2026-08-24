import { Controller, Post, Get, Param, Body, HttpCode, HttpStatus, Patch, ParseIntPipe } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) { }

  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.studentsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateData: any) {
    return this.studentsService.update(+id, updateData);
  }

  @Get('report/unsafe')
  getReportUnsafe() {
    return this.studentsService.getReportUnsafe();
  }

  @Get('report/safe')
  getReportSafe() {
    return this.studentsService.getReportSafe();
  }

  @Post(':id/view-unsafe')
  incrementViewUnsafe(@Param('id') id: string) {
    return this.studentsService.incrementViewUnsafe(+id);
  }

  @Post(':id/view-safe')
  incrementViewSafe(@Param('id') id: string) {
    return this.studentsService.incrementViewSafe(+id);
  }

  @Post(':id/process-report')
  processReport(@Param('id') id: string) {
    return this.studentsService.processGraduationReport(+id);
  }

  @Post(':id/enroll')
  async enroll(
    @Param('id', ParseIntPipe) studentId: number,
    @Body('courseId') courseId: number,
  ) {
    return await this.studentsService.enrollCourse(studentId, courseId || 101);
  }
}
