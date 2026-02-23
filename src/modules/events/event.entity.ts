import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum EventStatus {
  UPCOMING = 'Upcoming',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  @Index()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'date' })
  @Index()
  date: string;

  @Column({ length: 10 })
  time: string;

  @Column({ length: 255 })
  @Index()
  location: string;

  @Column({ length: 500, name: 'image_url' })
  image: string;

  @Column({
    type: 'enum',
    enum: EventStatus,
    default: EventStatus.UPCOMING,
  })
  @Index()
  status: EventStatus;

  @Column({ type: 'int', default: 0 })
  attendees: number;

  @Column({ length: 100, nullable: true })
  category: string;

  @Column({ type: 'int', nullable: true })
  maxAttendees: number;

  @Column({ type: 'text', nullable: true })
  additionalInfo: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}