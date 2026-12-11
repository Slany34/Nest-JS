import { MeetingRoom } from '../bookings.data.js';

export class CreateBookingDto {
  room: MeetingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}