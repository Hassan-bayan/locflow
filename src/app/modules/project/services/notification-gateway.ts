import { Server, Socket } from 'socket.io';
import { WebSocketGateway, WebSocketServer, SubscribeMessage } from '@nestjs/websockets';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class NotificationGateway {
  @WebSocketServer() server: Server;

  @SubscribeMessage('register')
  handleRegister(client: Socket, payload: { userId: number }) {
    const room = `user_${payload.userId}`;
    client.join(room);
    console.log(`Client ${client.id} joined room ${room}`);

    client.emit('test_connection', {
      task: { title: 'Test Connection' },
      message: 'You are registered for notifications!',
    });
  }

  emitToUser(userId: number, event: string, payload: any) {
    this.server.to(`user_${userId}`).emit(event, payload);
  }

  emitToAll(event: string, payload: any) {
    this.server.emit(event, payload);
  }
}
