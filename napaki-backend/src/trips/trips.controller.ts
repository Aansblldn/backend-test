import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('trips')
export class TripsController {
  constructor(private tripsService: TripsService) {}

  // ─── PUBLIC: GET ALL ───
  @Get()
  async findAll() {
    return this.tripsService.findAll();
  }

  // ─── PUBLIC: GET DETAIL ───
  @Get(':slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.tripsService.findBySlug(slug);
  }

  // ─── ORGANIZER: CREATE ───
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async create(@Body() dto: CreateTripDto, @Request() req: any) {
    return this.tripsService.create(req.user.userId, dto);
  }

  // ─── ORGANIZER: UPDATE ───
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTripDto,
    @Request() req: any,
  ) {
    return this.tripsService.update(id, req.user.userId, dto);
  }

  // ─── ORGANIZER: DELETE ───
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async remove(@Param('id') id: string, @Request() req: any) {
    return this.tripsService.remove(id, req.user.userId);
  }

  // ─── ORGANIZER: MY TRIPS ───
  @Get('organizer/my-trips')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZER')
  async findMyTrips(@Request() req: any) {
    return this.tripsService.findByOrganizer(req.user.userId);
  }
}