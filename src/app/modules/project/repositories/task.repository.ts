import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { TaskEntity } from '../entities/task.entity';
import { Attributes, WhereOptions } from 'sequelize';

@Injectable()
export class TaskRepository extends BaseRepository<TaskEntity> {
  constructor(
    @InjectModel(TaskEntity)
    private readonly taskModel: typeof TaskEntity,
  ) {
    super(taskModel);
  }

  async findTaskByUuid(filters: WhereOptions<Attributes<TaskEntity>>) {
    const task = await this.taskModel.findOne({
      where: filters,
      include: [
        { association: 'vendor', attributes: ['id', 'name', 'type'] },
        { association: 'calculationUnit', attributes: ['id', 'name', 'type'] },
        {
          association: 'files',
          attributes: [
            'id',
            'direction',
            'attachmentUrl',
            'createdAt',
            'updatedAt',
          ],
        },
        { association: 'calculationUnit', attributes: ['name'] },
        { association: 'status', attributes: ['name'] },
        {
          association: 'leTeamUsers',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: [] },
        },
        {
          association: 'taskUsers',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: ['role'] },
          include: [{ association: 'role', attributes: ['name'] }],
        },
      ],
    });

    const plain = task?.get({ plain: true }) ?? null;
    if (plain && Array.isArray(plain.taskUsers)) {
      plain.taskUsers = plain.taskUsers.map((u: any) => {
        const junctionKey = Object.keys(u).find(
          (k) => typeof u[k] === 'object' && !['role'].includes(k),
        );
        const junctionRole =
          junctionKey && u[junctionKey] ? u[junctionKey].role : undefined;
        const userRoleName = u?.role?.name;
        return {
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: junctionRole ?? userRoleName ?? null,
        } as any;
      });
    }

    return plain;
  }
}
