import { AvailabilityStatus } from '../dtos/create-availability.dto';

export interface TimeSlot {
  startTime: string;
  endTime: string;
  status: AvailabilityStatus;
  notes?: string;
}

export interface IDaySchedule {
  date: string;
  isDayOff: boolean;
  busySlots: TimeSlot[];
  availableSlots: TimeSlot[];
}

export interface AvailabilityStatsResponse {
  totalDays: number;
  daysOff: number;
  daysWithBusySlots: number;
  totalBusySlots: number;
  fullAvailableDays: number;
}

export interface CheckAvailabilityResponse {
  isAvailable: boolean;
  status: AvailabilityStatus;
  conflictingSlots?: any[];
  message: string;
}
