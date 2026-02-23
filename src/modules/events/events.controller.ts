import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpStatus,
  HttpCode,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventFilterDto } from './dto/event-filter.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('events')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createEventDto: CreateEventDto) {
    const event = await this.eventsService.create(createEventDto);
    return {
      success: true,
      message: 'Event created successfully',
      data: event,
    };
  }

  @Get()
  async findAll(@Query() filters: EventFilterDto) {
    const { events, total } = await this.eventsService.findAll(filters);
    return {
      success: true,
      data: events,
      meta: {
        total,
        filters,
      },
    };
  }

  @Get('stats')
  async getStats() {
    const stats = await this.eventsService.getEventsStats();
    return {
      success: true,
      data: stats,
    };
  }

  @Get('upcoming')
  async getUpcomingEvents() {
    const events = await this.eventsService.getUpcomingEvents();
    return {
      success: true,
      data: events,
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const event = await this.eventsService.findOne(id);
    return {
      success: true,
      data: event,
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    const event = await this.eventsService.update(id, updateEventDto);
    return {
      success: true,
      message: 'Event updated successfully',
      data: event,
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const event = await this.eventsService.updateStatus(id, updateStatusDto);
    return {
      success: true,
      message: 'Event status updated successfully',
      data: event,
    };
  }

  @Patch(':id/increment-attendees')
  async incrementAttendees(@Param('id', ParseIntPipe) id: number) {
    const event = await this.eventsService.incrementAttendees(id);
    return {
      success: true,
      message: 'Attendees incremented successfully',
      data: event,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.eventsService.remove(id);
    return {
      success: true,
      message: 'Event deleted successfully',
    };
  }

  @Delete('bulk/delete')
  @HttpCode(HttpStatus.OK)
  async bulkDelete(@Body('ids') ids: number[]) {
    await this.eventsService.bulkDelete(ids);
    return {
      success: true,
      message: `${ids.length} events deleted successfully`,
    };
  }
}