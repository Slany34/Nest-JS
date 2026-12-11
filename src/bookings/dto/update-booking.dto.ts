import { MeetingRoom } from '../bookings.data.js';

export class UpdateBookingDto {
  room?: MeetingRoom;
  bookedBy?: string;
  date?: string;
  startHour?: number;
  hours?: number;
}