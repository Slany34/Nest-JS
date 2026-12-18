import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Booking } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateBookingDto,
  QueryBookingsDto,
  UpdateBookingDto,
} from './schema/booking.schema.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ room, date, page, limit }: QueryBookingsDto) {
    const where: Prisma.BookingWhereInput = {};
    if (room) where.room = room;
    if (date) where.date = date;

    return this.prisma.$transaction(async (tx) => {
      const total = await tx.booking.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data =
        page > totalPages
          ? []
          : await tx.booking.findMany({
              where,
              skip: (page - 1) * limit,
              take: limit,
              orderBy: { id: 'asc' },
            });
      return {
        data,
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    return this.prisma.$queryRaw<Booking[]>`
      SELECT id, room, bookingCode, bookedBy, date, startHour, hours, createdAt
      FROM bookings
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(bookedBy) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return booking;
  }

  async create(data: CreateBookingDto) {
    try {
      return await this.prisma.booking.create({ data });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateBookingDto) {
    try {
      return await this.prisma.booking.update({ where: { id }, data });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }

    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [
          { field: 'bookingCode', message: 'bookingCode นี้ถูกใช้ไปแล้ว' },
        ],
      });
    }

    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as
        | { cause?: { column?: string } }
        | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [
          {
            field: typeof column === 'string' ? column : 'body',
            message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
          },
        ],
      });
    }

    return error;
  }
}