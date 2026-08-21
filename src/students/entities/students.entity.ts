import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  studentId!: string;

  @Column()
  name!: string;

  @Column()
  major!: string;

  @Column({ default: 'active'})
  status!: string;
}