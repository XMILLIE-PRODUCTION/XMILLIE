import { Module } from '@nestjs/common';
import { LivestreamService } from './services/livestream.service';
import { LivestreamController } from './controllers/livestream.controller';
import { LivestreamGateway } from './gateways/livestream.gateway';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [LivestreamService, LivestreamGateway],
  controllers: [LivestreamController],
  exports: [LivestreamService],
})
export class LivestreamModule {}
