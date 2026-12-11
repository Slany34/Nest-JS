export type MeetingRoom = 'R301' | 'R302' | 'R401' | 'R402';

export type Booking = {
  id: number;
  room: MeetingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-12-10', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'วิภาดา ศรีสุข', date: '2026-12-10', startHour: 13, hours: 3 },
  { id: 3, room: 'R401', bookedBy: 'กิตติพงษ์ ทองคำ', date: '2026-12-11', startHour: 10, hours: 2 },
  { id: 4, room: 'R402', bookedBy: 'นภาวรรณ พงษ์ไพร', date: '2026-12-11', startHour: 14, hours: 1 },
  { id: 5, room: 'R301', bookedBy: 'ธนพล รัตนกุล', date: '2026-12-12', startHour: 8, hours: 4 },
  { id: 6, room: 'R302', bookedBy: 'พิมพ์ชนก แสงทอง', date: '2026-12-12', startHour: 15, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'ณัฐวุฒิ สุวรรณดี', date: '2026-12-13', startHour: 9, hours: 1 },
  { id: 8, room: 'R402', bookedBy: 'อารยา จันทร์เพ็ญ', date: '2026-12-13', startHour: 11, hours: 3 },
  { id: 9, room: 'R301', bookedBy: 'วรเมธ บุญมี', date: '2026-12-14', startHour: 16, hours: 2 },
  { id: 10, room: 'R401', bookedBy: 'ชลธิชา มณีรัตน์', date: '2026-12-15', startHour: 10, hours: 2 },
];