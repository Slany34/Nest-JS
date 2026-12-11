export type MenuCategory = 'rice' | 'noodle' | 'drink' | 'dessert';

export type Menu = {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวกะเพราหมูสับไข่ดาว', shop: 'ครัวคุณป้า', category: 'rice', price: 55, spicyLevel: 3 },
  { id: 2, name: 'ก๋วยเตี๋ยวต้มยำหมูเด้ง', shop: 'ลุงหนวดก๋วยเตี๋ยว', category: 'noodle', price: 50, spicyLevel: 4 },
  { id: 3, name: 'ชาเย็นนมสด', shop: 'ป้าแก้วเครื่องดื่ม', category: 'drink', price: 30, spicyLevel: 0 },
  { id: 4, name: 'บัวลอยไข่หวาน', shop: 'ขนมหวานแม่ศรี', category: 'dessert', price: 35, spicyLevel: 0 },
  { id: 5, name: 'ข้าวหมูกรอบคั่วพริกเกลือ', shop: 'ครัวคุณป้า', category: 'rice', price: 65, spicyLevel: 3 },
  { id: 6, name: 'บะหมี่แห้งเป็ดย่าง', shop: 'ลุงหนวดก๋วยเตี๋ยว', category: 'noodle', price: 60, spicyLevel: 1 },
  { id: 7, name: 'อเมริกาโน่เย็น', shop: 'ป้าแก้วเครื่องดื่ม', category: 'drink', price: 40, spicyLevel: 0 },
  { id: 8, name: 'ข้าวเหนียวมะม่วง', shop: 'ขนมหวานแม่ศรี', category: 'dessert', price: 70, spicyLevel: 0 },
  { id: 9, name: 'ข้าวผัดต้มยำทะเล', shop: 'ครัวคุณป้า', category: 'rice', price: 75, spicyLevel: 5 },
  { id: 10, name: 'เย็นตาโฟเครื่องแน่น', shop: 'ลุงหนวดก๋วยเตี๋ยว', category: 'noodle', price: 55, spicyLevel: 2 },
];