import { Table, Column, ForeignKey, Model, BelongsTo, AllowNull, DataType } from 'sequelize-typescript';
import { PurchaseOrder } from './purchase-order.entity';
import { JobEntity } from '../../../../../app/modules/project/entities/job.entity';

@Table({
    tableName: 'purchase_order_jobs',
    timestamps: false,
})
export class PurchaseOrderJobEntity extends Model<PurchaseOrderJobEntity> {
    @ForeignKey(() => PurchaseOrder)
    @Column
    purchaseOrderId: number;

    @ForeignKey(() => JobEntity)
    @Column
    jobId: number;

    @BelongsTo(() => PurchaseOrder)
    purchaseOrder: PurchaseOrder;

    @BelongsTo(() => JobEntity)
    job: JobEntity;

    @Column({
        allowNull: false,
    })
    jobPrice: number;
}
