import { IsEnum, IsNotEmpty } from 'class-validator';
import { EventStatus } from '../event.entity';

export class UpdateStatusDto {
  @IsEnum(EventStatus)
  @IsNotEmpty()
  status: EventStatus;
}