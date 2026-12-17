import { z } from 'zod';

export const MenuCategorySchema = z.enum(['rice', 'noodle', 'drink', 'dessert']);

const BaseMenuSchema = z.object({
  name: z
    .string({ error: 'ต้องระบุชื่ออาหาร' })
    .trim()
    .min(1, 'ต้องระบุชื่ออาหาร')
    .max(120, 'ชื่ออาหารยาวเกิน 120 อักขระ'),
  shop: z
    .string({ error: 'ต้องระบุชื่อร้าน' })
    .trim()
    .min(1, 'ต้องระบุชื่อร้าน')
    .max(60, 'ชื่อร้านยาวเกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number({ error: 'ราคาต้องเป็นตัวเลข' })
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(10, 'ราคาต้องตั้งแต่ 10 บาทขึ้นไป')
    .max(500, 'ราคาต้องไม่เกิน 500 บาท'),
  spicyLevel: z
    .number({ error: 'ระดับความเผ็ดต้องเป็นตัวเลข' })
    .int('ระดับความเผ็ดต้องเป็นจำนวนเต็ม')
    .min(0, 'ระดับความเผ็ดต้องตั้งแต่ 0 ขึ้นไป')
    .max(5, 'ระดับความเผ็ดต้องไม่เกิน 5'),
});

export const CreateMenuSchema = BaseMenuSchema.refine(
  (data) =>
    !(
      (data.category === 'drink' || data.category === 'dessert') &&
      data.spicyLevel !== 0
    ),
  {
    message: 'เครื่องดื่ม (drink) และของหวาน (dessert) ต้องมี spicyLevel เป็น 0 เท่านั้น',
    path: ['spicyLevel'],
  },
);

export const UpdateMenuSchema = BaseMenuSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !(
        (data.category === 'drink' || data.category === 'dessert') &&
        data.spicyLevel !== undefined &&
        data.spicyLevel !== 0
      ),
    {
      message: 'เครื่องดื่ม (drink) และของหวาน (dessert) ต้องมี spicyLevel เป็น 0 เท่านั้น',
      path: ['spicyLevel'],
    },
  );

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce
      .number()
      .int('maxPrice ต้องเป็นจำนวนเต็ม')
      .min(0, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
      .optional(),
  ),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องไม่เกิน 50')
    .default(10),
});

export const SearchMenusSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;