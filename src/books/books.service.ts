import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, type Book } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateBookDto, QueryBooksDto, UpdateBookDto,
} from './schema/book.schema.js';
 
@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}
 
  async findAll({ category, page, limit }: QueryBooksDto) {
    const where = category ? { category } : {};
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.book.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data = page > totalPages ? [] : await tx.book.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((book) => this.toResponse(book)),
        meta: { page, limit, total, totalPages },
      };
    });
  }
 
  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Book[]>`
      SELECT id, title, author, category, price, year, isbn, stock, createdAt
      FROM books
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(CONCAT(title, ' ', author)) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
    return rows.map((book) => this.toResponse(book));
  }
  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    return this.toResponse(book);
  }
 
  async create(data: CreateBookDto) {
    try {
      const book = await this.prisma.book.create({ data });
      return this.toResponse(book);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }
 
  async update(id: number, data: UpdateBookDto) {
    try {
      const book = await this.prisma.book.update({ where: { id }, data });
      return this.toResponse(book);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }
 
  async remove(id: number): Promise<void> {
    try {
      await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }
 
  private toResponse(book: Book) {
    return { ...book, price: book.price.toNumber() };
  }
  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
 
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }
 
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'isbn', message: 'ISBN นี้ถูกใช้ไปแล้ว' }],
      });
    }
 
    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as {
        cause?: { column?: string };
      } | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        }],
      });
    }
 
    return error;
  }
}

// import { Injectable, NotFoundException } from '@nestjs/common';
// import { Book, books } from './books.data.js';
// import { PrismaService } from '../prisma/prisma.service.js';
 
// @Injectable()
// export class BooksService {
//   constructor(private readonly prisma: PrismaService) {}

//   private items: Book[] = [...books];
//   private nextId = 11;
 
//   findAll(category: string | undefined, page: number, limit: number) {
//     const filtered = category
//       ? this.items.filter((b) => b.category === category)
//       : this.items;
//     const start = (page - 1) * limit;
//     return {
//       data: filtered.slice(start, start + limit),
//       meta: {
//         page,
//         limit,
//         total: filtered.length,
//         totalPages: Math.ceil(filtered.length / limit),
//       },
//     };
//   }
 
//   search(keyword: string) {
//     const k = keyword.toLowerCase();
//     return this.items.filter((b) => {
//       const text = `${b.title} ${b.author}`.toLowerCase();
//       return text.includes(k);
//     });
//   }
 
//   findOne(id: number): Book {
//     const book = this.items.find((b) => b.id === id);
//     if (!book) {
//       throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
//     }
//     return book;
//   }
 
//   create(input: Omit<Book, 'id'>): Book {
//     const book: Book = { id: this.nextId++, ...input };
//     this.items.push(book);
//     return book;
//   }
 
//   update(id: number, changes: Partial<Omit<Book, 'id'>>): Book {
//     const book = this.findOne(id);
//     Object.assign(book, changes);
//     return book;
//   }
 
//   remove(id: number): void {
//     const book = this.findOne(id);
//     this.items.splice(this.items.indexOf(book), 1);
//   }
// }
