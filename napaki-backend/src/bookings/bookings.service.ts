import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // ─── CREATE BOOKING (Traveler) ───
  async create(userId: string, dto: CreateBookingDto) {
    // Cek trip exists dan active
    const trip = await this.prisma.trip.findUnique({
      where: { id: dto.tripId },
    });

    if (!trip || !trip.isActive) {
      throw new NotFoundException('Trip not found or inactive');
    }

    // Cek quota cukup
    if (trip.quotaLeft < dto.quantity) {
      throw new BadRequestException(`Only ${trip.quotaLeft} slots available`);
    }

    // Cek user sudah booking trip ini
    const existing = await this.prisma.booking.findFirst({
      where: {
        userId,
        tripId: dto.tripId,
        status: { not: BookingStatus.CANCELLED },
      },
    });

    if (existing) {
      throw new BadRequestException('You already booked this trip');
    }

    // Hitung total price
    const totalPrice = Number(trip.price) * dto.quantity;

    // Buat booking
    const booking = await this.prisma.booking.create({
      data: {
        userId,
        tripId: dto.tripId,
        quantity: dto.quantity,
        totalPrice,
        participantData: dto.participantData || {},
        status: trip.requiresApproval ? BookingStatus.PENDING_APPROVAL : BookingStatus.READY_TO_PAY,
      },
      include: {
        trip: {
          select: {
            title: true,
            startDate: true,
            price: true,
          },
        },
      },
    });

    return {
      message: 'Booking created successfully',
      booking,
    };
  }

  // ─── GET MY BOOKINGS (Traveler) ───
  async findByUser(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        trip: {
          select: {
            id: true,
            title: true,
            slug: true,
            startDate: true,
            location: true,
            images: true,
          },
        },
        payment: {
          select: {
            status: true,
            grossAmount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── GET TRIP BOOKINGS (Organizer) ───
  async findByTrip(tripId: string, organizerId: string) {
    // Cek trip milik organizer
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    if (trip.organizerId !== organizerId) {
      throw new ForbiddenException('You can only view bookings for your own trips');
    }

    return this.prisma.booking.findMany({
      where: { tripId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            documents: true,
          },
        },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── UPDATE STATUS (Organizer) ───
  async updateStatus(bookingId: string, organizerId: string, dto: UpdateStatusDto) {
    // Cek booking exists
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { trip: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Cek trip milik organizer
    if (booking.trip.organizerId !== organizerId) {
      throw new ForbiddenException('You can only update bookings for your own trips');
    }

    // Update status
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: dto.status },
      include: {
        trip: { select: { title: true } },
        user: { select: { name: true, email: true } },
      },
    });

    // Kalau status = PAID, kurangi quota
    if (dto.status === BookingStatus.PAID) {
      await this.prisma.trip.update({
        where: { id: booking.tripId },
        data: { quotaLeft: { decrement: booking.quantity } },
      });
    }

    // Kalau status = CANCELLED, kembalikan quota (kalau sebelumnya PAID)
    if (dto.status === BookingStatus.CANCELLED && booking.status === BookingStatus.PAID) {
      await this.prisma.trip.update({
        where: { id: booking.tripId },
        data: { quotaLeft: { increment: booking.quantity } },
      });
    }

    return {
      message: `Booking status updated to ${dto.status}`,
      booking: updated,
    };
  }

  // ─── CANCEL BOOKING (Traveler) ───
  async cancel(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }

    // Cek status bisa dicancel
    if (booking.status === BookingStatus.PAID) {
      throw new BadRequestException('Paid booking cannot be cancelled. Contact organizer.');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED },
    });

    return {
      message: 'Booking cancelled successfully',
      booking: updated,
    };
  }
}