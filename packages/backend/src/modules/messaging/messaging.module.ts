import { Module } from '@nestjs/common';
import { MessagingService } from './services/messaging.service';
import { MessagingController } from './controllers/messaging.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { MessagingGateway } from './gateways/messaging.gateway';

@Module({
  imports: [PrismaModule],
  providers: [MessagingService, MessagingGateway],
  controllers: [MessagingController],
  exports: [MessagingService],
})
export class MessagingModule {}
