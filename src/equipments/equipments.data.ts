export type EquipmentType = 'camera' | 'laptop' | 'sensor' | 'projector';
export type EquipmentStatus = 'available' | 'borrowed' | 'repair';

export type Equipment = {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS R50 DSLR Camera', type: 'camera', status: 'available', pricePerDay: 350, year: 2566 },
  { id: 2, name: 'ThinkPad X1 Carbon Gen 11', type: 'laptop', status: 'borrowed', pricePerDay: 500, year: 2566 },
  { id: 3, name: 'Ultrasonic Distance Sensor HC-SR04', type: 'sensor', status: 'available', pricePerDay: 30, year: 2564 },
  { id: 4, name: 'Epson EB-X51 XGA Projector', type: 'projector', status: 'repair', pricePerDay: 400, year: 2563 },
  { id: 5, name: 'Sony Alpha a6400 Mirrorless', type: 'camera', status: 'available', pricePerDay: 420, year: 2565 },
  { id: 6, name: 'MacBook Air M2 13-inch', type: 'laptop', status: 'available', pricePerDay: 600, year: 2566 },
  { id: 7, name: 'BME280 Temperature & Humidity Sensor', type: 'sensor', status: 'borrowed', pricePerDay: 45, year: 2565 },
  { id: 8, name: 'BenQ MW560 WXGA Projector', type: 'projector', status: 'available', pricePerDay: 380, year: 2564 },
  { id: 9, name: 'LiDAR ToF Laser Range Sensor', type: 'sensor', status: 'available', pricePerDay: 120, year: 2567 },
  { id: 10, name: 'Dell Latitude 5440 Laptop', type: 'laptop', status: 'repair', pricePerDay: 450, year: 2567 },
];