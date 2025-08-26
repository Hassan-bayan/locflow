import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Availability } from '../entities/availability.entity';
import { Op, WhereOptions, Attributes } from 'sequelize';
import { AvailabilityStatus } from '../dtos/create-availability.dto';

@Injectable()
export class AvailabilityRepository extends BaseRepository<Availability> {
  constructor(
    @InjectModel(Availability)
    private readonly availabilityModel: typeof Availability,
  ) {
    super(availabilityModel);
  }

  async findOverlappingSlots(
    userId: number,
    date: string,
    startTime: string,
    endTime: string,
  ): Promise<Availability[]> {
    return this.availabilityModel.findAll({
      where: {
        userId,
        date,
        status: AvailabilityStatus.BUSY,
        [Op.or]: [
          {
            startTime: { [Op.lt]: endTime },
            endTime: { [Op.gt]: startTime },
          },
        ],
      },
    });
  }

  async findUserAvailabilityByFilters(
    whereCondition: WhereOptions<Attributes<Availability>>,
  ): Promise<Availability[]> {
    return this.availabilityModel.findAll({
      where: whereCondition,
      order: [
        ['date', 'ASC'],
        ['startTime', 'ASC'],
      ],
    });
  }

  async findDayOff(userId: number, date: string): Promise<Availability | null> {
    return this.availabilityModel.findOne({
      where: { userId, date, status: AvailabilityStatus.DAY_OFF },
    });
  }

  async findBusySlotsForDate(
    userId: number,
    date: string,
  ): Promise<Availability[]> {
    return this.availabilityModel.findAll({
      where: { userId, date, status: AvailabilityStatus.BUSY },
      order: [['startTime', 'ASC']],
    });
  }

  async findUserAvailabilityInDateRange(
    userId: number,
    startDate: string,
    endDate: string,
  ): Promise<Availability[]> {
    return this.availabilityModel.findAll({
      where: {
        userId,
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
      order: [
        ['date', 'ASC'],
        ['startTime', 'ASC'],
      ],
    });
  }

  async findExistingRecordsForDate(
    userId: number,
    date: string,
  ): Promise<Availability[]> {
    return this.availabilityModel.findAll({
      where: { userId, date },
    });
  }

  async bulkCreate(records: any[]): Promise<Availability[]> {
    return this.availabilityModel.bulkCreate(records);
  }

  async deleteAvailability(userId: number, id: number): Promise<number> {
    return this.availabilityModel.destroy({
      where: { userId, id },
    });
  }

  async updateAvailability(
    userId: number,
    id: number,
    updateData: any,
  ): Promise<[number]> {
    return this.availabilityModel.update(updateData, {
      where: { userId, id },
    });
  }
}
