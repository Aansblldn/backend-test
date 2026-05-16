import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';

export enum RegisterRole {
  TRAVELER = 'TRAVELER',
  ORGANIZER = 'ORGANIZER',
}

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsEnum(RegisterRole)
  role?: RegisterRole;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}