import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  Table,
  BeforeUpdate,
  BeforeCreate,
  HasOne,
  AfterCreate,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
import { Gender } from '../../../../app/shared/enums/gender.enum';
import { RoleEntity } from './role.entity';
import { PermissionEntity } from './permission.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { hashPasswordUtil } from '../../../../app/shared/utils/hash.util';
import { VendorEntity } from '../../vendor/entities/vendor.entity';
import { ClientEntity } from '../../client/entities/client.entity';
import { ProjectUserEntity } from './project-users.entity';
import { ProjectEntity } from '../../project/entities/project.entity';
import { TaskEntity } from '../../project/entities/task.entity';
import { LETaskTeamMemberEntity } from '../../project/entities/le-team-task-.entity';

@Table({
  tableName: 'users',
  modelName: 'users',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['email', 'tenantId'],
    },
    {
      fields: ['tenantId'],
    },
  ],
})
export class UserEntity extends BaseEntity {
  @Column({
    allowNull: true,
  })
  firstName: string;

  @Column({
    allowNull: true,
  })
  lastName: string;

  @Column({
    allowNull: false,
  })
  email: string;

  @Column({
    allowNull: true,
  })
  password?: string;

  @Column({
    allowNull: true,
    defaultValue: null,
    type: DataType.DATE,
  })
  emailVerifiedAt?: Date;

  @Column({ defaultValue: true })
  active: boolean;

  @Column({
    allowNull: true,
    type: DataType.ENUM,
    values: Object.values(Gender),
    defaultValue: null,
  })
  gender: Gender;

  @Column({ allowNull: true })
  address: string;

  @Column({ allowNull: true })
  phone?: string;

  @Column({
    allowNull: true,
  })
  skypeId?: string;

  @Column({ allowNull: true, })
  lastLoginTime: Date;

  @Column({
    allowNull: true,
    type: DataType.FLOAT,
    defaultValue: null,
    comment: 'Margin percentage for the user',
  })
  margin?: number;

  @ForeignKey(() => RoleEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  roleId: number;

  @BelongsTo(() => RoleEntity, {
    foreignKey: 'roleId',
    onDelete: 'SET NULL',
  })
  role?: RoleEntity;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  tenantId?: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    onDelete: 'CASCADE',
  })
  tenant?: TenantEntity;

  @HasOne(() => VendorEntity, {
    foreignKey: 'userId',
  })
  vendor: VendorEntity;

  @HasOne(() => ClientEntity, {
    foreignKey: 'userId',
  })
  client: ClientEntity;

  @BelongsToMany(
    () => PermissionEntity,
    'users_permissions',
    'userId',
    'permissionId',
  )
  permissions?: PermissionEntity[];

  @BelongsToMany(() => ProjectEntity, () => ProjectUserEntity)
  projects: ProjectEntity[];

  @BelongsToMany(() => TaskEntity, {
    through: () => LETaskTeamMemberEntity,
    foreignKey: 'userId',
    otherKey: 'taskId',
  })
  tasks?: TaskEntity[];

  @BeforeCreate
  @BeforeUpdate
  static async hashPassword(instance: UserEntity) {
    if (instance.changed('password') && instance.password !== null) {
      instance.password = await hashPasswordUtil(instance.password);
    }
  }

  // @AfterCreate
  // static async createClient(instance: UserEntity) {
  //   const { id, email, firstName, lastName } = instance;

  //   await ClientEntity.create({
  //     userId: id,
  //     email,
  //     name: `${firstName ?? ''} ${lastName ?? ''}`.trim(),
  //   });
  // }
}