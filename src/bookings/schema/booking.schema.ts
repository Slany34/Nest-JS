import { z } from 'zod';

export const RoomSchema = z.enum(['R301', 'R302', 'R401', 'R402']);

export const DateStringSchema = z
  .string({ error: 'ต้องระบุวันที่' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน');

const BaseBookingSchema = z.object({
  room: RoomSchema,
  bookingCode: z
    .string()
    .trim()
    .min(1, 'bookingCode ต้องไม่เป็นข้อความว่าง')
    .max(20, 'bookingCode ต้องยาวไม่เกิน 20 อักขระ')
    .optional(),
  bookedBy: z
    .string({ error: 'ต้องระบุชื่อผู้จอง' })
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(100, 'ชื่อผู้จองยาวเกิน 100 อักขระ'),
  date: DateStringSchema,
  startHour: z
    .number({ error: 'เวลาเริ่มต้นต้องเป็นตัวเลข' })
    .int('เวลาเริ่มต้นต้องเป็นจำนวนเต็ม')
    .min(8, 'เวลาเริ่มต้นต้องตั้งแต่ 8 นาฬิกาขึ้นไป')
    .max(20, 'เวลาเริ่มต้นต้องไม่เกิน 20 นาฬิกา'),
  hours: z
    .number({ error: 'จำนวนชั่วโมงต้องเป็นตัวเลข' })
    .int('จำนวนชั่วโมงต้องเป็นจำนวนเต็ม')
    .min(1, 'จำนวนชั่วโมงต้องตั้งแต่ 1 ชั่วโมงขึ้นไป')
    .max(4, 'จำนวนชั่วโมงต้องไม่เกิน 4 ชั่วโมง'),
});

export const CreateBookingSchema = BaseBookingSchema.refine(
  (data) => data.startHour + data.hours <= 20,
  {
    message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  },
);

export const UpdateBookingSchema = BaseBookingSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !(
        data.startHour !== undefined &&
        data.hours !== undefined &&
        data.startHour + data.hours > 20
      ),
    {
      message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
      path: ['hours'],
    },
  );

export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: DateStringSchema.optional(),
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

export const SearchBookingsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export const BookingIdSchema = z.object({
  id: z
    .string()
    .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(-2_147_483_648, 'id อยู่นอกช่วงของชนิด INT')
        .max(2_147_483_647, 'id อยู่นอกช่วงของชนิด INT'),
    ),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
export type BookingIdDto = z.infer<typeof BookingIdSchema>;