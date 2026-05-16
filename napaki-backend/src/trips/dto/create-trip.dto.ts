// create-trip.dto.ts
import { Transform } from 'class-transformer';
import { IsString, IsNumber, IsEnum, IsBoolean, IsOptional, IsDate } from 'class-validator';
import { TripDifficulty } from '@prisma/client';

export class CreateTripDto {
  @IsString()
  title!: string;

  @IsString()
  slug!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  price!: number;

  @IsNumber()
  quotaMax!: number;

  @IsEnum(TripDifficulty)
  difficulty!: TripDifficulty;

  @IsBoolean()
  @IsOptional()
  requiresApproval?: boolean;

  @IsString()
  @IsOptional()
  minLicenseLevel?: string;

  // Ganti IsDateString jadi IsDate + Transform
  @IsDate()
  @Transform(({ value }) => new Date(value))
  startDate!: Date;

  @IsDate()
  @IsOptional()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  endDate?: Date;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  meetingPoint?: string;

  @IsString()
  @IsOptional()
  itinerary?: string;

  @IsString({ each: true })
  @IsOptional()
  includes?: string[];

  @IsString({ each: true })
  @IsOptional()
  excludes?: string[];

  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsOptional()
  metadata?: any;

  @IsString()
  categoryId!: string;
}