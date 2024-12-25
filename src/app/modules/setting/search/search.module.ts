import { Module } from '@nestjs/common';
import { ChatGptService } from './services/chatgpt.service';
import { ChatGptGateway } from './gateways/chatgpt.gateway';

@Module({
  controllers: [],
  providers: [ChatGptService, ChatGptGateway],
  exports: [],
})
export class SearchModule {}
