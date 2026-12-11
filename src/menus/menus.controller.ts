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
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';
import { MenuCategory } from './menus.data.js';
import { MenusService } from './menus.service.js';

const MAX_LIMIT = 50;
const ALLOWED_CATEGORIES: MenuCategory[] = ['rice', 'noodle', 'drink', 'dessert'];

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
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

    let maxPriceNumber: number | undefined;
    if (maxPrice !== undefined) {
      if (maxPrice.trim() === '') {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
      maxPriceNumber = Number(maxPrice);
      if (!Number.isInteger(maxPriceNumber) || maxPriceNumber < 0) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
    }

    return this.menusService.findAll(shop, maxPriceNumber, pageNumber, limitNumber);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    this.validatePayload(dto, false);
    return this.menusService.create({
      name: dto.name.trim(),
      shop: dto.shop.trim(),
      category: dto.category,
      price: dto.price,
      spicyLevel: dto.spicyLevel,
    });
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    this.validatePayload(dto, true);
    const normalized: UpdateMenuDto = { ...dto };
    if (normalized.name !== undefined) {
      normalized.name = normalized.name.trim();
    }
    if (normalized.shop !== undefined) {
      normalized.shop = normalized.shop.trim();
    }
    return this.menusService.update(id, normalized);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }

  private validatePayload(dto: Partial<CreateMenuDto>, isPartial: boolean): void {
    if (!isPartial || dto.name !== undefined) {
      if (
        typeof dto.name !== 'string' ||
        dto.name.trim().length < 1 ||
        dto.name.trim().length > 120
      ) {
        throw new BadRequestException('name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ');
      }
    }

    if (!isPartial || dto.shop !== undefined) {
      if (
        typeof dto.shop !== 'string' ||
        dto.shop.trim().length < 1 ||
        dto.shop.trim().length > 60
      ) {
        throw new BadRequestException('shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ');
      }
    }

    if (!isPartial || dto.category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(dto.category as MenuCategory)) {
        throw new BadRequestException('category ต้องเป็น rice, noodle, drink หรือ dessert');
      }
    }

    if (!isPartial || dto.price !== undefined) {
      if (
        !Number.isInteger(dto.price) ||
        (dto.price as number) < 10 ||
        (dto.price as number) > 500
      ) {
        throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500');
      }
    }

    if (!isPartial || dto.spicyLevel !== undefined) {
      if (
        !Number.isInteger(dto.spicyLevel) ||
        (dto.spicyLevel as number) < 0 ||
        (dto.spicyLevel as number) > 5
      ) {
        throw new BadRequestException('spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5');
      }
    }
  }
}