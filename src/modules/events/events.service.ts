import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, FindOptionsWhere } from 'typeorm';
import { Event, EventStatus } from './event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventFilterDto } from './dto/event-filter.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async create(createEventDto: CreateEventDto): Promise<Event> {
    try {
      // Determine initial status based on date
      const today = new Date().toISOString().split('T')[0];
      const status = createEventDto.date === today 
        ? EventStatus.UPCOMING 
        : createEventDto.date > today 
          ? EventStatus.UPCOMING 
          : EventStatus.COMPLETED;

      const event = this.eventRepository.create({
        ...createEventDto,
        status,
        attendees: 0,
        isActive: true,
      });

      const savedEvent = await this.eventRepository.save(event);
      this.logger.log(`Event created with ID: ${savedEvent.id}`);
      return savedEvent;
    } catch (error) {
      this.logger.error(`Failed to create event: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to create event');
    }
  }

  async findAll(filters: EventFilterDto): Promise<{ events: Event[]; total: number }> {
    try {
      const {
        search,
        status,
        fromDate,
        toDate,
        location,
        category,
        sortBy = 'date',
        sortOrder = 'ASC',
      } = filters;

      const where: FindOptionsWhere<Event> = { isActive: true };

      if (status) {
        where.status = status;
      }

      if (location) {
        where.location = Like(`%${location}%`);
      }

      if (category) {
        where.category = category;
      }

      if (fromDate || toDate) {
        where.date = Between(
          fromDate || '1970-01-01',
          toDate || '2100-12-31',
        );
      }

      if (search) {
        // Use raw query for OR conditions with search
        const [events, total] = await this.eventRepository
          .createQueryBuilder('event')
          .where('event.isActive = :isActive', { isActive: true })
          .andWhere(
            '(event.title LIKE :search OR event.description LIKE :search OR event.location LIKE :search)',
            { search: `%${search}%` },
          )
          .orderBy(`event.${sortBy}`, sortOrder)
          .getManyAndCount();

        return { events, total };
      }

      const [events, total] = await this.eventRepository.findAndCount({
        where,
        order: {
          [sortBy]: sortOrder,
        },
      });

      return { events, total };
    } catch (error) {
      this.logger.error(`Failed to fetch events: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch events');
    }
  }

  async findOne(id: number): Promise<Event> {
    try {
      const event = await this.eventRepository.findOne({
        where: { id, isActive: true },
      });

      if (!event) {
        throw new NotFoundException(`Event with ID ${id} not found`);
      }

      return event;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch event: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch event');
    }
  }

  async update(id: number, updateEventDto: UpdateEventDto): Promise<Event> {
    try {
      const event = await this.findOne(id);

      // Update status based on new date if date is being updated
      if (updateEventDto.date && updateEventDto.date !== event.date) {
        const today = new Date().toISOString().split('T')[0];
        updateEventDto.status = updateEventDto.date === today 
          ? EventStatus.UPCOMING 
          : updateEventDto.date > today 
            ? EventStatus.UPCOMING 
            : EventStatus.COMPLETED;
      }

      Object.assign(event, updateEventDto);
      const updatedEvent = await this.eventRepository.save(event);
      
      this.logger.log(`Event updated with ID: ${id}`);
      return updatedEvent;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to update event: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to update event');
    }
  }

  async updateStatus(id: number, updateStatusDto: UpdateStatusDto): Promise<Event> {
    try {
      const event = await this.findOne(id);
      event.status = updateStatusDto.status;
      
      const updatedEvent = await this.eventRepository.save(event);
      this.logger.log(`Event status updated for ID: ${id} to ${updateStatusDto.status}`);
      
      return updatedEvent;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to update event status: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to update event status');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const event = await this.findOne(id);
      
      // Soft delete - just mark as inactive
      event.isActive = false;
      await this.eventRepository.save(event);
      
      // For hard delete, uncomment below and comment above
      // await this.eventRepository.remove(event);
      
      this.logger.log(`Event deleted with ID: ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete event: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to delete event');
    }
  }

  async getUpcomingEvents(): Promise<Event[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      return await this.eventRepository.find({
        where: {
          date: Between(today, '2100-12-31'),
          status: EventStatus.UPCOMING,
          isActive: true,
        },
        order: {
          date: 'ASC',
          time: 'ASC',
        },
        take: 10,
      });
    } catch (error) {
      this.logger.error(`Failed to fetch upcoming events: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch upcoming events');
    }
  }

  async getEventsStats(): Promise<any> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const total = await this.eventRepository.count({ where: { isActive: true } });
      const upcoming = await this.eventRepository.count({
        where: {
          date: Between(today, '2100-12-31'),
          status: EventStatus.UPCOMING,
          isActive: true,
        },
      });
      const completed = await this.eventRepository.count({
        where: {
          date: Between('1970-01-01', today),
          status: EventStatus.COMPLETED,
          isActive: true,
        },
      });
      
      return { total, upcoming, completed };
    } catch (error) {
      this.logger.error(`Failed to fetch event stats: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch event statistics');
    }
  }

  async incrementAttendees(id: number): Promise<Event> {
    try {
      const event = await this.findOne(id);
      
      if (event.maxAttendees && event.attendees >= event.maxAttendees) {
        throw new BadRequestException('Event has reached maximum attendees');
      }
      
      event.attendees += 1;
      return await this.eventRepository.save(event);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to increment attendees: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to increment attendees');
    }
  }

  async bulkDelete(ids: number[]): Promise<void> {
    try {
      await this.eventRepository.update(
        { id: ids },
        { isActive: false }
      );
      this.logger.log(`Bulk deleted events with IDs: ${ids.join(', ')}`);
    } catch (error) {
      this.logger.error(`Failed to bulk delete events: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to bulk delete events');
    }
  }
}