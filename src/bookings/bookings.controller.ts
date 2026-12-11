import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { MeetingRoom } from './bookings.data.js';
import { BookingsService } from './bookings.service.js';

const MAX_LIMIT = 50;
const ALLOWED_ROOMS: MeetingRoom[] = ['R301', 'R302', 'R401', 'R402'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value: string): boolean {
  if (!DATE_REGEX.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    if (room !== undefined && !ALLOWED_ROOMS.includes(room as MeetingRoom)) {
      throw new BadRequestException('room ต้องเป็น R301, R302, R401 หรือ R402');
    }
    if (date !== undefined && !isValidDateString(date)) {
      throw new BadRequestException('date ต้องมีรูปแบบ YYYY-MM-DD ที่ถูกต้อง');
    }

    return this.bookingsService.findAll(room, date, pageNumber, limitNumber);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.bookingsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBookingDto) {
    this.validatePayload(dto, false);
    return this.bookingsService.create({
      room: dto.room,
      bookedBy: dto.bookedBy.trim(),
      date: dto.date,
      startHour: dto.startHour,
      hours: dto.hours,
    });
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookingDto) {
    this.validatePayload(dto, true);
    const normalized: UpdateBookingDto = { ...dto };
    if (normalized.bookedBy !== undefined) {
      normalized.bookedBy = normalized.bookedBy.trim();
    }
    return this.bookingsService.update(id, normalized);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }

  private validatePayload(dto: Partial<CreateBookingDto>, isPartial: boolean): void {
    if (!isPartial || dto.room !== undefined) {
      if (!ALLOWED_ROOMS.includes(dto.room as MeetingRoom)) {
        throw new BadRequestException('room ต้องเป็น R301, R302, R401 หรือ R402');
      }
    }

    if (!isPartial || dto.bookedBy !== undefined) {
      if (
        typeof dto.bookedBy !== 'string' ||
        dto.bookedBy.trim().length < 1 ||
        dto.bookedBy.trim().length > 80
      ) {
        throw new BadRequestException('bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ');
      }
    }

    if (!isPartial || dto.date !== undefined) {
      if (typeof dto.date !== 'string' || !isValidDateString(dto.date)) {
        throw new BadRequestException('date ต้องมีรูปแบบ YYYY-MM-DD ที่ถูกต้อง');
      }
    }

    if (!isPartial || dto.startHour !== undefined) {
      if (
        !Number.isInteger(dto.startHour) ||
        (dto.startHour as number) < 8 ||
        (dto.startHour as number) > 18
      ) {
        throw new BadRequestException('startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18');
      }
    }

    if (!isPartial || dto.hours !== undefined) {
      if (
        !Number.isInteger(dto.hours) ||
        (dto.hours as number) < 1 ||
        (dto.hours as number) > 4
      ) {
        throw new BadRequestException('hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4');
      }
    }
  }
}