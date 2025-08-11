import {
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserEntity } from '../../user/entities/user.entity';
import { RoleEntity } from '../../user/entities/role.entity';
import { PermissionEntity } from '../../user/entities/permission.entity';

@Injectable()
export class BrandAdmin_PMGuard extends JwtAuthGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isValidToken = await super.canActivate(context);

    if (!isValidToken) {
      return false;
    }

    const request = context.switchToHttp().getRequest<any>();
    const user = request.user as any;

    // Reload user with role and permissions from DB
    const userWithPermissions = await UserEntity.findByPk(user.userId, {
      include: [
        {
          model: RoleEntity,
          include: [
            {
              model: PermissionEntity,
              through: { attributes: [] }, // hide pivot table
            },
          ],
        },
      ],
    });

    if (!userWithPermissions || !userWithPermissions.role) {
      throw new HttpException(
        'User role or permissions not found',
        HttpStatus.FORBIDDEN
      );
    }

    const permissions = userWithPermissions.role.permissions.map(
      (p) => p.name
    );

    // Check for either "project.create" or "project.update"
    if (!permissions.includes('project.create') && !permissions.includes('project.update') && !permissions.includes('job.create')&& !permissions.includes('job.update')) {
      throw new HttpException(
        'You are not authorized to add or update project',
        HttpStatus.FORBIDDEN
      );
    }

    return true;
  }
}
