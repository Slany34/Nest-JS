import { Injectable, NotFoundException } from '@nestjs/common';
import { Booking, bookings } from './bookings.data.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11;

  findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter((item) => {
      const matchRoom = room ? item.room === room : true;
      const matchDate = date ? item.date === date : true;
      return matchRoom && matchDate;
    });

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

  search(keyword: string) {
    const q = keyword.trim().toLowerCase();
    return this.items.filter((item) =>
      item.bookedBy.toLowerCase().includes(q),
    );
  }

  findOne(id: number): Booking {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return found;
  }

  create(input: Omit<Booking, 'id'>): Booking {
    const created: Booking = { id: this.nextId++, ...input };
    this.items.push(created);
    return created;
  }

  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    const index = this.items.indexOf(item);
    this.items.splice(index, 1);
  }
}