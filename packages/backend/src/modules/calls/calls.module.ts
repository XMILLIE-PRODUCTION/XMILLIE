import { Module } from '@nestjs/common';
import { CallsService } from './services/calls.service';
import { CallsController } from './controllers/calls.controller';
import { CallsGateway } from './gateways/calls.gateway';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [CallsService, CallsGateway],
  controllers: [CallsController],
  exports: [CallsService],
})
export class CallsModule {}
