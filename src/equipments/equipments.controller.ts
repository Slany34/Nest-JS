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
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';
import { EquipmentStatus, EquipmentType } from './equipments.data.js';
import { EquipmentsService } from './equipments.service.js';

const MAX_LIMIT = 50;
const ALLOWED_TYPES: EquipmentType[] = ['camera', 'laptop', 'sensor', 'projector'];
const ALLOWED_STATUSES: EquipmentStatus[] = ['available', 'borrowed', 'repair'];

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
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
    if (type !== undefined && !ALLOWED_TYPES.includes(type as EquipmentType)) {
      throw new BadRequestException('type ต้องเป็น camera, laptop, sensor หรือ projector');
    }
    if (status !== undefined && !ALLOWED_STATUSES.includes(status as EquipmentStatus)) {
      throw new BadRequestException('status ต้องเป็น available, borrowed หรือ repair');
    }

    return this.equipmentsService.findAll(type, status, pageNumber, limitNumber);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.equipmentsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    this.validatePayload(dto, false);
    return this.equipmentsService.create({
      name: dto.name.trim(),
      type: dto.type,
      status: dto.status,
      pricePerDay: dto.pricePerDay,
      year: dto.year,
    });
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEquipmentDto,
  ) {
    this.validatePayload(dto, true);
    const normalized: UpdateEquipmentDto = { ...dto };
    if (normalized.name !== undefined) {
      normalized.name = normalized.name.trim();
    }
    return this.equipmentsService.update(id, normalized);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }

  private validatePayload(
    dto: Partial<CreateEquipmentDto>,
    isPartial: boolean,
  ): void {
    if (!isPartial || dto.name !== undefined) {
      if (
        typeof dto.name !== 'string' ||
        dto.name.trim().length < 1 ||
        dto.name.trim().length > 120
      ) {
        throw new BadRequestException('name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ');
      }
    }

    if (!isPartial || dto.type !== undefined) {
      if (!ALLOWED_TYPES.includes(dto.type as EquipmentType)) {
        throw new BadRequestException('type ต้องเป็น camera, laptop, sensor หรือ projector');
      }
    }

    if (!isPartial || dto.status !== undefined) {
      if (!ALLOWED_STATUSES.includes(dto.status as EquipmentStatus)) {
        throw new BadRequestException('status ต้องเป็น available, borrowed หรือ repair');
      }
    }

    if (!isPartial || dto.pricePerDay !== undefined) {
      if (
        !Number.isInteger(dto.pricePerDay) ||
        (dto.pricePerDay as number) < 0 ||
        (dto.pricePerDay as number) > 5000
      ) {
        throw new BadRequestException('pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000');
      }
    }

    if (!isPartial || dto.year !== undefined) {
      if (
        !Number.isInteger(dto.year) ||
        (dto.year as number) < 2550 ||
        (dto.year as number) > 2569
      ) {
        throw new BadRequestException('year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569');
      }
    }
  }
}