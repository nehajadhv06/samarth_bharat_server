import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
} from 'class-validator';

export class CreateCauseDto {
  @IsString()
  @IsNotEmpty()
  causeTitle: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  keyInitiatives: string[];

  @IsString()
  @IsNotEmpty()
  impactDescription: string;
}