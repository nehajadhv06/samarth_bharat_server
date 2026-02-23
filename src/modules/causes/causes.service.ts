import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cause } from './cause.entity';
import { CreateCauseDto } from './dto/create-cause.dto';
import { UpdateCauseDto } from './dto/update-cause.dto';

@Injectable()
export class CausesService {
  constructor(
    @InjectRepository(Cause)
    private readonly causeRepository: Repository<Cause>,
  ) {}

  async create(createCauseDto: CreateCauseDto): Promise<Cause> {
    const cause = this.causeRepository.create(createCauseDto);
    return await this.causeRepository.save(cause);
  }

  async findAll(): Promise<Cause[]> {
    return await this.causeRepository.find();
  }

  async findOne(id: string): Promise<Cause> {
    const cause = await this.causeRepository.findOne({
      where: { id },
    });

    if (!cause) {
      throw new NotFoundException(`Cause with ID ${id} not found`);
    }

    return cause;
  }

  async update(id: string, updateCauseDto: UpdateCauseDto): Promise<Cause> {
    const cause = await this.findOne(id);

    Object.assign(cause, updateCauseDto);

    return await this.causeRepository.save(cause);
  }

  async remove(id: string): Promise<void> {
    const cause = await this.findOne(id);
    await this.causeRepository.remove(cause);
  }
}