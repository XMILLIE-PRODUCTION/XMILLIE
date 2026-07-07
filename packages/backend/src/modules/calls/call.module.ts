import { Module } from '@nestjs/common';
import { CallService } from './services/call.service';
import { CallRepository } from './repositories/call.repository';
import { CallController } from './controllers/call.controller';
import { CallGateway } from './gateways/call.gateway';
import { PrismaModule } from '../../prisma/prisma.module';
import { TwilioService } from './integrations/twilio.service';

@Module({
  imports: [PrismaModule],
  controllers: [CallController],
  providers: [
    CallService,
    CallRepository,
    CallGateway,
    TwilioService,
  ],
  exports: [CallService],
})
export class CallModule {}
