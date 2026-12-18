import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from './schema/equipment.schema.js';

export interface Equipment extends CreateEquipmentDto {
  id: number;
}

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [
    { id: 1, name: 'Canon EOS R5', category: 'camera', status: 'available', pricePerDay: 800, year: 2566 },
    { id: 2, name: 'Sony A7 IV', category: 'camera', status: 'borrowed', pricePerDay: 750, year: 2565 },
    { id: 3, name: 'MacBook Pro M2', category: 'laptop', status: 'available', pricePerDay: 600, year: 2566 },
    { id: 4, name: 'Dell XPS 15', category: 'laptop', status: 'repair', pricePerDay: 0, year: 2564 },
    { id: 5, name: 'Epson EB-X51', category: 'projector', status: 'available', pricePerDay: 400, year: 2563 },
    { id: 6, name: 'BenQ MH560', category: 'projector', status: 'borrowed', pricePerDay: 450, year: 2565 },
    { id: 7, name: 'DHT22 Temp Sensor', category: 'sensor', status: 'available', pricePerDay: 50, year: 2567 },
    { id: 8, name: 'Ultrasonic HC-SR04', category: 'sensor', status: 'available', pricePerDay: 40, year: 2567 },
    { id: 9, name: 'Lenovo ThinkPad X1', category: 'laptop', status: 'available', pricePerDay: 550, year: 2566 },
    { id: 10, name: 'Fujifilm X-T5', category: 'camera', status: 'repair', pricePerDay: 0, year: 2565 },
  ];
  private nextId = 11;

  findAll(
    category: string | undefined,
    status: string | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;
    if (category) {
      filtered = filtered.filter((e) => e.category === category);
    }
    if (status) {
      filtered = filtered.filter((e) => e.status === status);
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

  search(keyword: string): Equipment[] {
    const k = keyword.toLowerCase();
    return this.items.filter((e) => e.name.toLowerCase().includes(k));
  }

  findOne(id: number): Equipment {
    const equipment = this.items.find((e) => e.id === id);
    if (!equipment) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return equipment;
  }

  create(input: CreateEquipmentDto): Equipment {
    const equipment: Equipment = { id: this.nextId++, ...input };
    this.items.push(equipment);
    return equipment;
  }

  update(id: number, changes: UpdateEquipmentDto): Equipment {
    const equipment = this.findOne(id);
    Object.assign(equipment, changes);
    return equipment;
  }

  remove(id: number): void {
    const equipment = this.findOne(id);
    this.items.splice(this.items.indexOf(equipment), 1);
  }
}