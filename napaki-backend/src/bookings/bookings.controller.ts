import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // ─── TRAVELER: CREATE BOOKING ───
  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateBookingDto, @Request() req: any) {
    return this.bookingsService.create(req.user.userId, dto);
  }

  // ─── TRAVELER: MY BOOKINGS ───
  @Get('my')
  @UseGuards(JwtAuthGuard)
  async findMyBookings(@Request() req: any) {
    return this.bookingsService.findByUser(req.user.userId);
  }

  // ─── ORGANIZER: TRIP BOOKINGS ───
  @Get('trip/:tripId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async findTripBookings(@Param('tripId') tripId: string, @Request() req: any) {
    return this.bookingsService.findByTrip(tripId, req.user.userId);
  }

  // ─── ORGANIZER: UPDATE STATUS ───
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
    @Request() req: any,
  ) {
    return this.bookingsService.updateStatus(id, req.user.userId, dto);
  }

  // ─── TRAVELER: CANCEL ───
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async cancel(@Param('id') id: string, @Request() req: any) {
    return this.bookingsService.cancel(id, req.user.userId);
  }
}