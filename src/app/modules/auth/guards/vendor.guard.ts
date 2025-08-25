import { ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { UserEntity } from "../../user/entities/user.entity";
import { RoleEntity } from "../../user/entities/role.entity";
import { PermissionEntity } from "../../user/entities/permission.entity";


@Injectable()
export class VendorGuard extends JwtAuthGuard {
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

    if (userWithPermissions.role.name != "vendor") {
      throw new HttpException(
        'Only Vendor Can Do This Action',
        HttpStatus.FORBIDDEN
      );
    }

    return true;
  }
}
