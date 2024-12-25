import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';

import { ChatGptService } from '../services/chatgpt.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  path: '/prompt',
})
export class ChatGptGateway {
  constructor(private readonly chatGptService: ChatGptService) {}

  @SubscribeMessage('prompt')
  async handlePrompt(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { prompt } = data;
      const response = await this.chatGptService.getChatCompletion(prompt);
      console.log(response);
    } catch (error) {
      console.log('Error handling prompt:', error.message);
      client.emit('promptError', { error: 'Failed to get completion' });
    }
  }
}
