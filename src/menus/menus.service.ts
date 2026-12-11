import { Injectable, NotFoundException } from '@nestjs/common';
import { Menu, menus } from './menus.data.js';

@Injectable()
export class MenusService {
  private items: Menu[] = [...menus];
  private nextId = 11;

  findAll(
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const normalizedShop = shop ? shop.trim().toLowerCase() : undefined;

    const filtered = this.items.filter((item) => {
      const matchShop = normalizedShop
        ? item.shop.toLowerCase().includes(normalizedShop)
        : true;
      const matchMaxPrice =
        maxPrice !== undefined ? item.price <= maxPrice : true;
      return matchShop && matchMaxPrice;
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
    return this.items.filter((item) => {
      const text = `${item.name} ${item.shop}`.toLowerCase();
      return text.includes(q);
    });
  }

  findOne(id: number): Menu {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    return found;
  }

  create(input: Omit<Menu, 'id'>): Menu {
    const created: Menu = { id: this.nextId++, ...input };
    this.items.push(created);
    return created;
  }

  update(id: number, changes: Partial<Omit<Menu, 'id'>>): Menu {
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