import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Mentor } from '../../mentors/entities/mentor.entity';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  rating: number; // 1-5

  @Column({ type: 'text', nullable: true })
  comment: string;

  @ManyToOne(() => User, (user) => user.reviewsGiven)
  @JoinColumn()
  student: User;

  @Column()
  studentId: string;

  @ManyToOne(() => Mentor, (mentor) => mentor.reviews)
  @JoinColumn()
  mentor: Mentor;

  @Column()
  mentorId: string;

  @CreateDateColumn()
  createdAt: Date;
}
