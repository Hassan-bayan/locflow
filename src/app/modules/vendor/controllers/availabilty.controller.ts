import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { AvailabilityService } from '../services/availability.service';
import {
  CreateAvailabilityDto,
  AvailabilityStatus,
} from '../dtos/create-availability.dto';
import { UpdateAvailabilityDto } from '../dtos/update-availability.dto';
import { QueryAvailabilityDto } from '../dtos/query-availability.dto';
import { BatchAvailabilityDto } from '../dtos/batch-availability.dto';
import { CheckAvailabilityDto } from '../dtos/check-availability.dto';
import {
  IDaySchedule,
  AvailabilityStatsResponse,
  CheckAvailabilityResponse,
} from '../interfaces/availability.interface';

@Controller('users/:userId/availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  async create(
    @Param('userId') userId: number,
    @Body() createAvailabilityDto: CreateAvailabilityDto,
  ) {
    return this.availabilityService.create(userId, createAvailabilityDto);
  }

  @Get()
  async findUserAvailability(
    @Param('userId') userId: number,
    @Query() query: QueryAvailabilityDto,
  ) {
    return this.availabilityService.findUserAvailability(userId, query);
  }

  @Get('month/:year/:month')
  async getMonthSchedule(
    @Param('userId') userId: number,
    @Param('year') year: number,
    @Param('month') month: number,
  ): Promise<IDaySchedule[]> {
    if (month < 1 || month > 12) {
      throw new BadRequestException('Month must be between 1 and 12');
    }

    // if (year < 1900 || year > 2100) {
    //   throw new BadRequestException('Year must be between 1900 and 2100');
    // }

    return this.availabilityService.getMonthSchedule(userId, year, month);
  }

  @Post('check')
  async checkTimeSlot(
    @Param('userId') userId: number,
    @Body() checkDto: CheckAvailabilityDto,
  ): Promise<CheckAvailabilityResponse> {
    return this.availabilityService.checkTimeSlotAvailability(userId, checkDto);
  }

  @Get('day/:date')
  async getDaySchedule(
    @Param('userId') userId: number,
    @Param('date') date: string,
  ): Promise<IDaySchedule> {
    return this.availabilityService.getDaySchedule(userId, date);
  }

  @Get('week/:startDate')
  async getWeekSchedule(
    @Param('userId') userId: number,
    @Param('startDate') startDate: string,
  ): Promise<IDaySchedule[]> {
    return this.availabilityService.getWeekSchedule(userId, startDate);
  }

  @Get('stats')
  async getStats(
    @Param('userId') userId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<AvailabilityStatsResponse> {
    return this.availabilityService.getAvailabilityStats(
      userId,
      startDate,
      endDate,
    );
  }

  @Patch(':id')
  async update(
    @Param('userId') userId: number,
    @Param('id') id: number,
    @Body() updateAvailabilityDto: UpdateAvailabilityDto,
  ) {
    return this.availabilityService.updateAvailability(
      userId,
      id,
      updateAvailabilityDto,
    );
  }

  @Delete(':id')
  async remove(@Param('userId') userId: number, @Param('id') id: number) {
    await this.availabilityService.deleteAvailability(userId, id);
    return { message: 'Availability record deleted successfully' };
  }

  @Post('batch')
  async setBatch(
    @Param('userId') userId: number,
    @Body() batchDto: BatchAvailabilityDto,
  ) {
    return this.availabilityService.setBatchAvailability(userId, batchDto);
  }

  @Post('day-off')
  async setDayOff(
    @Param('userId') userId: number,
    @Body() dayOffDto: { dates: string[]; notes?: string },
  ) {
    return this.availabilityService.setBatchAvailability(userId, {
      dates: dayOffDto.dates,
      status: AvailabilityStatus.DAY_OFF,
      notes: dayOffDto.notes,
    });
  }

  @Post('busy')
  async setBusy(
    @Param('userId') userId: number,
    @Body()
    busyDto: {
      dates: string[];
      startTime: string;
      endTime: string;
      notes?: string;
    },
  ) {
    return this.availabilityService.setBatchAvailability(userId, {
      dates: busyDto.dates,
      status: AvailabilityStatus.BUSY,
      startTime: busyDto.startTime,
      endTime: busyDto.endTime,
      notes: busyDto.notes,
    });
  }
}
