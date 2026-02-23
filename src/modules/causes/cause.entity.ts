import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('causes')
export class Cause {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  causeTitle: string;

  @Column('text')
  description: string;

  @Column({ nullable: true })
  image: string;

  @Column('simple-array')
  keyInitiatives: string[];

  @Column('text')
  impactDescription: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}