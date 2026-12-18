import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMenuDto, UpdateMenuDto } from './schema/menus.schema.js';

export interface Menu extends CreateMenuDto {
  id: number;
}

@Injectable()
export class MenusService {
  private items: Menu[] = [
    { id: 1, name: 'ข้าวกะเพราหมูกรอบ', shop: 'ร้านป้าแดง', category: 'rice', price: 60, spicyLevel: 3 },
    { id: 2, name: 'ข้าวผัดหมู', shop: 'ร้านป้าแดง', category: 'rice', price: 45, spicyLevel: 0 },
    { id: 3, name: 'ก๋วยเตี๋ยวต้มยำ', shop: 'ร้านลุงหนวด', category: 'noodle', price: 50, spicyLevel: 4 },
    { id: 4, name: 'บะหมี่หมูแดง', shop: 'ร้านลุงหนวด', category: 'noodle', price: 45, spicyLevel: 1 },
    { id: 5, name: 'ชาเขียวเย็น', shop: 'ร้านน้ำปั่น', category: 'drink', price: 30, spicyLevel: 0 },
    { id: 6, name: 'โกโก้เย็น', shop: 'ร้านน้ำปั่น', category: 'drink', price: 35, spicyLevel: 0 },
    { id: 7, name: 'บัวลอยไข่หวาน', shop: 'ร้านขนมหวาน', category: 'dessert', price: 35, spicyLevel: 0 },
    { id: 8, name: 'ทับทิมกรอบ', shop: 'ร้านขนมหวาน', category: 'dessert', price: 40, spicyLevel: 0 },
    { id: 9, name: 'ข้าวหมูกระเทียม', shop: 'ร้านเจ๊ไฝ', category: 'rice', price: 50, spicyLevel: 0 },
    { id: 10, name: 'เย็นตาโฟหม้อไฟ', shop: 'ร้านลุงหนวด', category: 'noodle', price: 70, spicyLevel: 3 },
  ];
  private nextId = 11;

  findAll(
    category: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;
    if (category) {
      filtered = filtered.filter((m) => m.category === category);
    }
    if (maxPrice !== undefined) {
      filtered = filtered.filter((m) => m.price <= maxPrice);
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

  search(keyword: string): Menu[] {
    const k = keyword.toLowerCase();
    return this.items.filter((m) => {
      const text = `${m.name} ${m.shop}`.toLowerCase();
      return text.includes(k);
    });
  }

  findOne(id: number): Menu {
    const menu = this.items.find((m) => m.id === id);
    if (!menu) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    return menu;
  }

  create(input: CreateMenuDto): Menu {
    const menu: Menu = { id: this.nextId++, ...input };
    this.items.push(menu);
    return menu;
  }

  update(id: number, changes: UpdateMenuDto): Menu {
    const menu = this.findOne(id);
    Object.assign(menu, changes);
    return menu;
  }

  remove(id: number): void {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }
}