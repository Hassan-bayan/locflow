import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { QuoteEntity } from './quote.entity';
import { BaseEntity } from '../../../shared/classes/base-entity';

export enum QuoteFileDirection {
  IN = 'in',
  OUT = 'out',
}

@Table({ tableName: 'quote_files', timestamps: true, paranoid: true })
export class QuoteFileEntity extends BaseEntity {
  @ForeignKey(() => QuoteEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  quoteId: number;

  @BelongsTo(() => QuoteEntity, {
    foreignKey: 'quoteId',
    onDelete: 'CASCADE',
  })
  quote: QuoteEntity;

  @Column({
    type: DataType.ENUM(...Object.values(QuoteFileDirection)),
    allowNull: false,
    defaultValue: QuoteFileDirection.IN,
  })
  direction: QuoteFileDirection;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  attachmentUrl: string;
}
