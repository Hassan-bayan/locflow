import { Injectable, Inject } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { AddOnesEntity } from '../entities/addOnes.entity';
import { AddOnesDto } from '../dtos/add-ones.dto';
import { AttrValuesEntity } from '../entities/attributeValues.entity';

@Injectable()
export class AddOnesService {
  constructor(
    // @Inject('SEQUELIZE') private readonly sequelize: Sequelize, // Inject Sequelize instance
  ) {}

  async createAddOnes(
    entityId: number,
    entityName: string,
    addOnes: AddOnesDto[],
  ) {
    try {
      // Map through the addOnes DTOs to create AddOnesEntity and bulk insert AttrValuesEntity
      await Promise.all(
        addOnes.map(async (addOne) => {
          // Create the AddOnesEntity without a transaction
          const addOnesEntity = await AddOnesEntity.create({
            attrName: addOne.attrName,
            entityId,
            entityName,
          });

          // Save associated AttrValuesEntity without a transaction
          if (addOne.addOnes && addOne.addOnes.length > 0) {
            const attrValues = addOne.addOnes.map((attrValue) => ({
              attrValue: attrValue.attrValue,
              addOnesId: addOnesEntity.id,
            }));
            await AttrValuesEntity.bulkCreate(attrValues);
          }
        })
      );
    } catch (error) {
      throw error; // If an error occurs, it will be thrown without rollback
    }
  }
}
