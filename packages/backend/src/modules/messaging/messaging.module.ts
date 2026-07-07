import { Module } from '@nestjs/common';
import { MessagingService } from './services/messaging.service';
import { MessageRepository } from './repositories/message.repository';
import { ChatRepository } from './repositories/chat.repository';
import { MessagingController } from './controllers/messaging.controller';
import { MessagingGateway } from './gateways/messaging.gateway';
import { PrismaModule } from '../../prisma/prisma.module';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [PrismaModule, CacheModule.register()],
  controllers: [MessagingController],
  providers: [
    MessagingService,
    MessageRepository,
    ChatRepository,
    MessagingGateway,
  ],
  exports: [MessagingService],
})
export class MessagingModule {}
