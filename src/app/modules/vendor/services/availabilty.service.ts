import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { Availability } from '../entities/availability.entity';
import {
  CreateAvailabilityDto,
  AvailabilityStatus,
} from '../dtos/create-availability.dto';
import { UpdateAvailabilityDto } from '../dtos/update-availability.dto';
import { QueryAvailabilityDto } from '../dtos/query-availability.dto';
import { BatchAvailabilityDto } from '../dtos/batch-availability.dto';
import { CheckAvailabilityDto } from '../dtos/check-availability.dto';
import {
  TimeSlot,
  IDaySchedule,
  AvailabilityStatsResponse,
  CheckAvailabilityResponse,
} from '../interfaces/availability.interface';
import { Op } from 'sequelize';
import { AvailabilityRepository } from '../repositories/availability.repository';

@Injectable()
export class AvailabilityService {
  constructor(
    private readonly availabilityRepository: AvailabilityRepository,
  ) {}

  async create(
    userId: number,
    createAvailabilityDto: CreateAvailabilityDto,
  ): Promise<Availability> {
    const { date, status, startTime, endTime, notes } = createAvailabilityDto;

    if (status === AvailabilityStatus.DAY_OFF) {
      const existingRecords =
        await this.availabilityRepository.findExistingRecordsForDate(
          userId,
          date,
        );
      console.log('Existing records for date:', existingRecords);
      if (existingRecords.length > 0) {
        throw new ConflictException(
          'Cannot set day off - existing time slots found for this date',
        );
      }

      return this.availabilityRepository.create({
        userId,
        date,
        status,
        startTime: null,
        endTime: null,
        notes,
      });
    }

    if (status === AvailabilityStatus.BUSY) {
      if (!startTime || !endTime) {
        throw new BadRequestException(
          'Start time and end time are required for busy status',
        );
      }

      if (startTime >= endTime) {
        throw new BadRequestException('Start time must be before end time');
      }

      const dayOff = await this.availabilityRepository.findDayOff(userId, date);

      if (dayOff) {
        throw new ConflictException(
          'Cannot add busy slot - user is off for the entire day',
        );
      }

      const overlapping =
        await this.availabilityRepository.findOverlappingSlots(
          userId,
          date,
          startTime,
          endTime,
        );
      if (overlapping.length > 0) {
        throw new ConflictException(
          'Time slot overlaps with existing busy period',
        );
      }
    }

    return this.availabilityRepository.create({
      userId,
      date,
      status,
      startTime: status === AvailabilityStatus.BUSY ? startTime : null,
      endTime: status === AvailabilityStatus.BUSY ? endTime : null,
      notes,
    });
  }

  async findUserAvailability(
    userId: number,
    query: QueryAvailabilityDto,
  ): Promise<Availability[]> {
    const whereCondition: any = { userId };

    if (query.startDate || query.endDate) {
      whereCondition.date = {};
      if (query.startDate) {
        whereCondition.date[Op.gte] = query.startDate;
      }
      if (query.endDate) {
        whereCondition.date[Op.lte] = query.endDate;
      }
    }

    if (query.status) {
      whereCondition.status = query.status;
    }

    if (query.timeFrom || query.timeTo) {
      const timeCondition: any = {};
      if (query.timeFrom) {
        timeCondition[Op.gte] = query.timeFrom;
      }
      if (query.timeTo) {
        timeCondition[Op.lte] = query.timeTo;
      }
      whereCondition.startTime = timeCondition;
    }

    return this.availabilityRepository.findUserAvailabilityByFilters(
      whereCondition,
    );
  }

  async getMonthSchedule(
    userId: number,
    year: number,
    month: number,
  ): Promise<IDaySchedule[]> {
    // Calculate month boundaries
    const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    // Single database query for entire month
    const records =
      await this.availabilityRepository.findUserAvailabilityByFilters({
        userId,
        date: {
          [Op.between]: [startDate, endDate],
        },
      });

    // Group records by date
    const groupedByDate = records.reduce(
      (acc, record) => {
        if (!acc[record.date]) acc[record.date] = [];
        acc[record.date].push(record);
        return acc;
      },
      {} as Record<string, any[]>,
    );

    // Generate complete month schedule
    return this.generateMonthScheduleFromRecords(groupedByDate, year, month);
  }

  private generateMonthScheduleFromRecords(
    groupedByDate: Record<string, any[]>,
    year: number,
    month: number,
  ): IDaySchedule[] {
    const monthSchedule: IDaySchedule[] = [];
    const daysInMonth = new Date(year, month, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month - 1, day)
        .toISOString()
        .split('T')[0];
      const dayRecords = groupedByDate[currentDate] || [];

      const busySlots = dayRecords
        .filter((record) => record.status === AvailabilityStatus.BUSY)
        .map((record) => ({
          startTime: record.startTime,
          endTime: record.endTime,
          status: record.status,
          notes: record.notes,
        }));

      const isDayOff = dayRecords.some(
        (record) => record.status === AvailabilityStatus.DAY_OFF,
      );

      const hasBusySlots = busySlots.length > 0;
      const isAvailable = !isDayOff && !hasBusySlots;

      let availableSlots = [];
      if (isDayOff) {
        availableSlots = [];
      } else {
        availableSlots = this.generateAvailableSlots(busySlots);
      }

      const daySchedule = {
        date: currentDate,
        dayOfWeek: new Date(year, month - 1, day).getDay(),
        schedules: dayRecords.map((record) => ({
          id: record.id,
          startTime: record.startTime,
          endTime: record.endTime,
          status: record.status,
          notes: record.notes,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        })),
        isAvailable,
        isDayOff,
        totalSlots: dayRecords.length,
        busySlots: busySlots,
        availableSlots: availableSlots,
      };

      monthSchedule.push(daySchedule);
    }

    return monthSchedule;
  }

  async checkTimeSlotAvailability(
    userId: number,
    checkDto: CheckAvailabilityDto,
  ): Promise<CheckAvailabilityResponse> {
    const { date, startTime, endTime } = checkDto;

    const dayOff = await this.availabilityRepository.findDayOff(userId, date);

    if (dayOff) {
      return {
        isAvailable: false,
        status: AvailabilityStatus.DAY_OFF,
        message: 'User is off for the entire day',
      };
    }

    if (!startTime || !endTime) {
      const busySlots = await this.availabilityRepository.findBusySlotsForDate(
        userId,
        date,
      );

      return {
        isAvailable: busySlots.length === 0,
        status:
          busySlots.length > 0
            ? AvailabilityStatus.BUSY
            : AvailabilityStatus.AVAILABLE,
        conflictingSlots: busySlots,
        message:
          busySlots.length > 0
            ? `User has ${busySlots.length} busy slot(s) on this date`
            : 'User is available',
      };
    }

    const conflictingSlots =
      await this.availabilityRepository.findOverlappingSlots(
        userId,
        date,
        startTime,
        endTime,
      );

    return {
      isAvailable: conflictingSlots.length === 0,
      status:
        conflictingSlots.length > 0
          ? AvailabilityStatus.BUSY
          : AvailabilityStatus.AVAILABLE,
      conflictingSlots,
      message:
        conflictingSlots.length > 0
          ? 'Time slot conflicts with existing busy periods'
          : 'Time slot is available',
    };
  }

  async getDaySchedule(userId: number, date: string): Promise<IDaySchedule> {
    const records =
      await this.availabilityRepository.findUserAvailabilityByFilters({
        userId,
        date,
      });

    const dayOffRecord = records.find(
      (r) => r.status === AvailabilityStatus.DAY_OFF,
    );

    if (dayOffRecord) {
      return {
        date,
        isDayOff: true,
        busySlots: [
          {
            startTime: '00:00:00',
            endTime: '23:59:59',
            status: AvailabilityStatus.DAY_OFF,
            notes: dayOffRecord.notes,
          },
        ],
        availableSlots: [],
      };
    }

    const busySlots = records
      .filter((r) => r.status === AvailabilityStatus.BUSY)
      .map((r) => ({
        startTime: r.startTime,
        endTime: r.endTime,
        status: r.status,
        notes: r.notes,
      }));

    const availableSlots = this.generateAvailableSlots(busySlots);

    return {
      date,
      isDayOff: false,
      busySlots: busySlots,
      availableSlots,
    };
  }

  private generateAvailableSlots(busySlots: TimeSlot[]): TimeSlot[] {
    if (busySlots.length === 0) {
      return [
        {
          startTime: '00:00:00',
          endTime: '23:59:59',
          status: AvailabilityStatus.AVAILABLE,
        },
      ];
    }

    const availableSlots: TimeSlot[] = [];
    const sortedSlots = busySlots.sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );

    if (sortedSlots[0].startTime > '00:00:00') {
      availableSlots.push({
        startTime: '00:00:00',
        endTime: sortedSlots[0].startTime,
        status: AvailabilityStatus.AVAILABLE,
      });
    }

    for (let i = 0; i < sortedSlots.length - 1; i++) {
      const currentEnd = sortedSlots[i].endTime;
      const nextStart = sortedSlots[i + 1].startTime;

      if (currentEnd < nextStart) {
        availableSlots.push({
          startTime: currentEnd,
          endTime: nextStart,
          status: AvailabilityStatus.AVAILABLE,
        });
      }
    }
    const lastSlot = sortedSlots[sortedSlots.length - 1];
    if (lastSlot.endTime < '23:59:59') {
      availableSlots.push({
        startTime: lastSlot.endTime,
        endTime: '23:59:59',
        status: AvailabilityStatus.AVAILABLE,
      });
    }

    return availableSlots;
  }

  async getWeekSchedule(
    userId: number,
    startDate: string,
  ): Promise<IDaySchedule[]> {
    const weekSchedule: IDaySchedule[] = [];

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(currentDate.getDate() + i);
      const dateString = currentDate.toISOString().split('T')[0];

      const daySchedule = await this.getDaySchedule(userId, dateString);
      weekSchedule.push(daySchedule);
    }

    return weekSchedule;
  }

  async setBatchAvailability(
    userId: number,
    batchDto: BatchAvailabilityDto,
  ): Promise<Availability[]> {
    const results: Availability[] = [];

    for (const date of batchDto.dates) {
      try {
        const availability = await this.create(userId, {
          date,
          status: batchDto.status,
          startTime: batchDto.startTime,
          endTime: batchDto.endTime,
          notes: batchDto.notes,
        });
        results.push(availability);
      } catch (error) {
        console.error(`Failed to set availability for ${date}:`, error.message);
      }
    }

    return results;
  }

  async updateAvailability(
    userId: number,
    id: number,
    updateDto: UpdateAvailabilityDto,
  ): Promise<Availability> {
    const availability = await this.availabilityRepository.findOneBy({
      id,
      userId,
    });

    if (!availability) {
      throw new NotFoundException('Availability record not found');
    }

    if (updateDto.status === AvailabilityStatus.BUSY) {
      if (!updateDto.startTime || !updateDto.endTime) {
        throw new BadRequestException(
          'Start time and end time are required for busy status',
        );
      }

      const overlapping =
        await this.availabilityRepository.findUserAvailabilityByFilters({
          userId,
          date: availability.date,
          status: AvailabilityStatus.BUSY,
          id: { [Op.ne]: id },
          [Op.or]: [
            {
              startTime: { [Op.lt]: updateDto.endTime },
              endTime: { [Op.gt]: updateDto.startTime },
            },
          ],
        });

      if (overlapping.length > 0) {
        throw new ConflictException(
          'Updated time slot would overlap with existing busy period',
        );
      }
    }

    await this.availabilityRepository.updateAvailability(userId, id, updateDto);
    return this.availabilityRepository.findOneBy({ id, userId });
  }

  async deleteAvailability(userId: number, id: number): Promise<void> {
    const result = await this.availabilityRepository.deleteAvailability(
      userId,
      id,
    );

    if (result === 0) {
      throw new NotFoundException('Availability record not found');
    }
  }

  async getAvailabilityStats(
    userId: number,
    startDate?: string,
    endDate?: string,
  ): Promise<AvailabilityStatsResponse> {
    const whereCondition: any = { userId };

    if (startDate || endDate) {
      whereCondition.date = {};
      if (startDate) {
        whereCondition.date[Op.gte] = startDate;
      }
      if (endDate) {
        whereCondition.date[Op.lte] = endDate;
      }
    }

    const allRecords =
      await this.availabilityRepository.findUserAvailabilityByFilters(
        whereCondition,
      );

    const dayOffCount = allRecords.filter(
      (r) => r.status === AvailabilityStatus.DAY_OFF,
    ).length;
    const busySlots = allRecords.filter(
      (r) => r.status === AvailabilityStatus.BUSY,
    );

    const datesWithBusySlots = new Set(busySlots.map((r) => r.date));

    const start = new Date(startDate || '1900-01-01');
    const end = new Date(endDate || '2100-12-31');
    const totalDays =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const fullAvailableDays = totalDays - dayOffCount - datesWithBusySlots.size;

    return {
      totalDays,
      daysOff: dayOffCount,
      daysWithBusySlots: datesWithBusySlots.size,
      totalBusySlots: busySlots.length,
      fullAvailableDays: Math.max(0, fullAvailableDays),
    };
  }
}
