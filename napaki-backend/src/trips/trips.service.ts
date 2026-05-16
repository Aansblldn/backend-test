import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

  // ─── CREATE (Organizer only) ───
  async create(organizerId: string, dto: CreateTripDto) {
    const trip = await this.prisma.trip.create({
      data: {
        ...dto,
        organizerId,
        quotaLeft: dto.quotaMax, // Set quotaLeft = quotaMax saat create
        price: dto.price,
      },
    });
    return trip;
  }

  // ─── GET ALL (Public) ───
  async findAll() {
    return this.prisma.trip.findMany({
      where: { isActive: true },
      include: {
        category: true,
        organizer: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  // ─── GET ONE BY SLUG (Public) ───
  async findBySlug(slug: string) {
    const trip = await this.prisma.trip.findUnique({
      where: { slug },
      include: {
        category: true,
        organizer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        reviews: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { bookings: true, reviews: true },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    return trip;
  }

  // ─── UPDATE (Organizer only, trip sendiri) ───
  async update(tripId: string, organizerId: string, dto: UpdateTripDto) {
    // Cek trip ada dan milik organizer
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    if (trip.organizerId !== organizerId) {
      throw new ForbiddenException('You can only edit your own trips');
    }

    return this.prisma.trip.update({
      where: { id: tripId },
      data: dto,
    });
  }

  // ─── DELETE (Organizer only, trip sendiri) ───
  async remove(tripId: string, organizerId: string) {
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    if (trip.organizerId !== organizerId) {
      throw new ForbiddenException('You can only delete your own trips');
    }

    // Soft delete: set isActive = false (bisa juga hard delete)
    return this.prisma.trip.update({
      where: { id: tripId },
      data: { isActive: false },
    });
  }

  // ─── GET ORGANIZER'S TRIPS ───
  async findByOrganizer(organizerId: string) {
    return this.prisma.trip.findMany({
      where: { organizerId },
      include: {
        category: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}