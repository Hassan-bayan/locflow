// import {
//   BelongsTo,
//   Column,
//   DataType,
//   ForeignKey,
//   Table,
// } from 'sequelize-typescript';
// import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
// import { BaseEntity } from 'src/app/shared/classes/base-entity';
// import { AccountEntity } from './account.entity';

// @Table({
//   tableName: 'account_mapping',
//   modelName: 'account_mapping',
//   indexes: [],
// })
// export class AccountMappingEntity extends BaseEntity {
//   @ForeignKey(() => TenantEntity)
//   @Column({
//     allowNull: true,
//     type: DataType.BIGINT,
//   })
//   tenantId: number;

//   @BelongsTo(() => TenantEntity, {
//     foreignKey: 'tenantId',
//     onDelete: 'CASCADE',
//   })
//   tenant: TenantEntity;

//   @Column({
//     allowNull: false,
//   })
//   mappingType: string;

//   @ForeignKey(() => AccountEntity)
//   @Column({
//     allowNull: false,
//     type: DataType.BIGINT,
//   })
//   accountId: number;

//   @BelongsTo(() => AccountEntity, {
//     foreignKey: 'accountId',
//     onDelete: 'CASCADE',
//   })
//   account: AccountEntity;
// }
