import { IsString, IsNumber, IsOptional, IsJSON, Min } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  tripId!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;

  @IsOptional()
  participantData?: any; // NIK, lisensi per orang
}