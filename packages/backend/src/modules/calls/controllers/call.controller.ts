import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  Query,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CallService } from '../services/call.service';

@Controller('calls')
@UseGuards(JwtAuthGuard)
export class CallController {
  constructor(private readonly callService: CallService) {}

  @Post('initiate')
  async initiateCall(
    @Body() data: { recipientId: string; type: 'VOICE' | 'VIDEO' },
    @Req() req: any
  ) {
    return this.callService.initiateCall(req.user.id, data.recipientId, data.type);
  }

  @Post(':id/accept')
  @HttpCode(200)
  async acceptCall(@Param('id') callId: string, @Req() req: any) {
    return this.callService.acceptCall(callId, req.user.id);
  }

  @Post(':id/reject')
  @HttpCode(200)
  async rejectCall(@Param('id') callId: string, @Req() req: any) {
    return this.callService.rejectCall(callId, req.user.id);
  }

  @Post(':id/end')
  @HttpCode(200)
  async endCall(@Param('id') callId: string, @Req() req: any) {
    return this.callService.endCall(callId, req.user.id);
  }

  @Get(':id')
  async getCall(@Param('id') callId: string) {
    return this.callService.getCall(callId);
  }

  @Get('history')
  async getHistory(
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 50,
    @Req() req: any
  ) {
    return this.callService.getCallHistory(req.user.id, skip, take);
  }

  @Post(':id/metrics')
  @HttpCode(200)
  async recordMetrics(
    @Param('id') callId: string,
    @Body() metrics: any
  ) {
    return this.callService.recordMetrics(callId, metrics);
  }

  @Get('stats/user')
  async getStats(@Req() req: any) {
    return this.callService.getCallStats(req.user.id);
  }
}
