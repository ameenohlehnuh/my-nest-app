import { Test, TestingModule } from '@nestjs/testing';
import { StudentsService } from './students.service';
import { NotFoundException } from '@nestjs/common';

describe('StudentsService', () => {
  let service: StudentsService;
  let mockStudentRepository: any;

  // Mock Data สำหรับใช้ในชุดทดสอบ
  const mockStudent = {
    id: 1,
    studentId: '6510110001',
    name: 'John Doe',
    major: 'CPE',
  };

  beforeEach(async () => {
    mockStudentRepository = {
      findAll: jest.fn().mockReturnValue([mockStudent]),
      findById: jest.fn().mockReturnValue(mockStudent),
      findByStudentId: jest.fn().mockReturnValue(mockStudent),
      create: jest.fn().mockReturnValue(mockStudent),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [StudentsService,
        {
          provide: 'STUDENT_REPOSITORY',
          useValue: mockStudentRepository,
        }
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a student if found', () => {
      const studentId = 1;
      const result = service.findOne(studentId);

      expect(mockStudentRepository.findById).toHaveBeenCalledWith(studentId);
      expect(mockStudentRepository.findById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockStudent);
    });

    it('should throw NotFoundException if student not found', () => {
      mockStudentRepository.findById.mockReturnValue(undefined);
      expect(() => service.findOne(99)).toThrow(NotFoundException);
    });
  });
});
