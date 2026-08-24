export interface EnrollmentCreatedEvent {
  studentId: number;
  courseId: number;
  email: string;
  enrolledAt: string;
}