import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateBookingDto,
  UpdateBookingDto,
} from './schema/booking.schema.js';

export interface Booking extends CreateBookingDto {
  id: number;
}

@Injectable()
export class BookingsService {
  private items: Booking[] = [
    { id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-05-10', startHour: 9, hours: 2 },
    { id: 2, room: 'R302', bookedBy: 'สมหญิง รักเรียน', date: '2026-05-10', startHour: 13, hours: 2 },
    { id: 3, room: 'R401', bookedBy: 'วิชัย ตั้งใจ', date: '2026-05-11', startHour: 10, hours: 3 },
    { id: 4, room: 'R402', bookedBy: 'มานี มีนา', date: '2026-05-11', startHour: 14, hours: 2 },
    { id: 5, room: 'R301', bookedBy: 'ปิติ ยินดี', date: '2026-05-12', startHour: 8, hours: 4 },
    { id: 6, room: 'R302', bookedBy: 'ชูใจ ใฝ่รู้', date: '2026-05-12', startHour: 15, hours: 2 },
    { id: 7, room: 'R401', bookedBy: 'วีระ กล้าหาญ', date: '2026-05-13', startHour: 9, hours: 3 },
    { id: 8, room: 'R402', bookedBy: 'กานดา สุขใจ', date: '2026-05-13', startHour: 16, hours: 2 },
    { id: 9, room: 'R301', bookedBy: 'อนันต์ พัฒนา', date: '2026-05-14', startHour: 11, hours: 2 },
    { id: 10, room: 'R302', bookedBy: 'สมชาย ใจดี', date: '2026-05-14', startHour: 14, hours: 3 },
  ];
  private nextId = 11;

  findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;
    if (room) {
      filtered = filtered.filter((b) => b.room === room);
    }
    if (date) {
      filtered = filtered.filter((b) => b.date === date);
    }
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(keyword: string): Booking[] {
    const k = keyword.toLowerCase();
    return this.items.filter((b) => b.bookedBy.toLowerCase().includes(k));
  }

  findOne(id: number): Booking {
    const booking = this.items.find((b) => b.id === id);
    if (!booking) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return booking;
  }

  create(input: CreateBookingDto): Booking {
    const booking: Booking = { id: this.nextId++, ...input };
    this.items.push(booking);
    return booking;
  }

  update(id: number, changes: UpdateBookingDto): Booking {
    const booking = this.findOne(id);
    Object.assign(booking, changes);
    return booking;
  }

  remove(id: number): void {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }
}