import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { compare } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PayloadDto } from './dtos/payload.dto';
import { LoginDto, RefreshTokenDto } from './dtos/login.dto';
import { UserRepository } from '../user/repositories/user.repository';
import { TenantRepository } from '../tenant/repositories/tenant.repository';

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

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken);

      const user = await this.userRepository.findOneBy({
        id: payload.userId,
        uuid: payload.uuid,
      });

      if (!user) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const tokenPayload: PayloadDto = {
        userId: user.id,
        uuid: user.uuid,
        tenantId: user.tenantId,
        email: user.email,
        roleId: user.roleId,
      };

      const newAccessToken = this.jwtService.sign(tokenPayload, { expiresIn: '7d' });
      const newRefreshToken = this.jwtService.sign(tokenPayload, { expiresIn: '7d' });

      await this.userRepository.update(
        { id: user.id },
        { lastLoginTime: new Date() }
      );

      const { password, ...userWithoutPassword } = user;

      return {
        user: userWithoutPassword,
        token: newAccessToken,
        refreshToken: newRefreshToken,
        accessTokenExpiresIn: 604800,
        refreshTokenExpiresIn: 604800,
      };

    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }
      throw error;
    }
  }

}
