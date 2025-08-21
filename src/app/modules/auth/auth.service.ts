import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { compare } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PayloadDto } from './dtos/payload.dto';
import { UserRepository } from '../user/repositories/user.repository';
import { UserEntity } from '../user/entities/user.entity';
import { TenantRepository } from '../tenant/repositories/tenant.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { LoginDto } from './dtos/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tenantRepository: TenantRepository,
    private readonly jwtService: JwtService,
  ) { }

  async verfiyUser(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);
    if (!user || !(await compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    delete user.password;
    user.permissions = user.permissions.map((opt: any) => opt.name);
    user.role.permissions = user.role.permissions.map((opt: any) => opt.name);
    return user;
  }

  async validateUserToken(payload: PayloadDto) {
    const { userId } = payload;
    const checkUser = await this.userRepository.findUserBy({
      id: userId,
      tenantId: payload.tenantId,
    });
    if (!checkUser) {
      throw new UnauthorizedException();
    }

    const { uuid, role, permissions, tenantId, email } = checkUser;

    const acl = {
      role: role?.name,
      permissions: role?.permissions.concat(permissions ?? []),
    };
    return { userId, uuid, tenantId, acl, email };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findOneBy({
      email: loginDto.email,
    });

    if (!user || !(await compare(loginDto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ Update login time and get updated user in one call
    const updatedUserEntity = await this.userRepository.update(
      { id: user.id },
      { lastLoginTime: new Date() }
    );

    // Convert to plain object
    const updatedUser = updatedUserEntity.get({ plain: true });

    // Remove password
    delete updatedUser.password;

    const { id, uuid, tenantId, email, roleId } = updatedUser;

    const tokenPayload: PayloadDto = {
      userId: id,
      uuid,
      tenantId,
      email,
      roleId,
    };

    const token = this.jwtService.sign(tokenPayload, { expiresIn: '10m' });
    // const token = this.jwtService.sign(tokenPayload, { expiresIn: '7d' });
    const refreshToken = this.jwtService.sign(tokenPayload, { expiresIn: '7d' });

    return {
      user: updatedUser,
      token,
      refreshToken,
      accessTokenExpiresIn: 600,
      refreshTokenExpiresIn: 604800,
    };
  }


  async generateWsAuthToken(user: {
    userUuid: string;
    tenantId: number;
  }): Promise<string> {
    const { tenantId, userUuid } = user;
    const checkUser = await this.userRepository.findUserBy({
      uuid: userUuid,
      tenantId: tenantId,
    });
    if (!checkUser) {
      throw new UnauthorizedException();
    }
    const payload = { sub: userUuid, tenantId };
    return this.jwtService.sign(payload, { expiresIn: '20m' });
  }

  async refreshToken(user) {
    // TODO
    // check the token in redis

    const userCheck = await this.userRepository.findByEmail(user.email);
    if (!userCheck) {
      // can check her if the user is soft deleted
      throw new NotFoundException();
    }

    const tokenPayload: PayloadDto = {
      userId: userCheck.id,
      uuid: userCheck.uuid,
      tenantId: userCheck.tenantId,
      email: userCheck.email,
      roleId: userCheck.roleId
    };

    const accessTokenExpiresIn = 100000000000000000000000000000000000000000000;
    const refreshTokenExpiresIn = 100000000000000000000000000000000000000000000;

    const token = this.jwtService.sign(tokenPayload, {
      // expiresIn: accessTokenExpiresIn,
    });

    const refreshToken = this.jwtService.sign(tokenPayload, {
      // expiresIn: refreshTokenExpiresIn,
    });

    return { token, refreshToken, accessTokenExpiresIn, refreshTokenExpiresIn };
  }
}
