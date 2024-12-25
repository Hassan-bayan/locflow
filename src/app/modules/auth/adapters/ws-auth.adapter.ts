import { IoAdapter } from '@nestjs/platform-socket.io';
import { JwtService } from '@nestjs/jwt';
import {
  INestApplication,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class WsAuthAdapter extends IoAdapter {
  constructor(private readonly app: INestApplication) {
    super(app);
  }

  createIOServer(port: number, options?: any): Server {
    const server = super.createIOServer(port, options);
    const jwtService = this.app.get(JwtService);
    server.use((socket: Socket, next) => {
      const token = socket.handshake.auth.token?.split(' ')[1];

      if (!token) {
        return next(
          new UnauthorizedException('Authentication token is missing'),
        );
      }

      try {
        const payload = jwtService.verify(token);
        socket.data.user = payload;
        next();
      } catch (err) {
        return next(
          new UnauthorizedException('Invalid or expired authentication token'),
        );
      }
    });

    return server;
  }
}
