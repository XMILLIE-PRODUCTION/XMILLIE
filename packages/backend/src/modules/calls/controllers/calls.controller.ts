import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CallsService } from '../services/calls.service';
import { InitiateCallDto } from '../dtos/initiate-call.dto';

@Controller('calls')
@UseGuards(JwtAuthGuard)
export class CallsController {
  constructor(private readonly callsService: CallsService) {}

  @Post('initiate')
  async initiateCall(@Body() initiateCallDto: InitiateCallDto, @Req() req: any) {
    return this.callsService.initiateCall(initiateCallDto, req.user.id);
  }

  @Post(':id/accept')
  async acceptCall(@Param('id') callId: string, @Req() req: any) {
    return this.callsService.acceptCall(callId, req.user.id);
  }

  @Post(':id/decline')
  async declineCall(@Param('id') callId: string, @Req() req: any) {
    return this.callsService.declineCall(callId, req.user.id);
  }

  @Post(':id/end')
  async endCall(@Param('id') callId: string, @Req() req: any) {
    return this.callsService.endCall(callId, req.user.id);
  }

  @Get('history')
  async getCallHistory(
    @Query('skip') skip = 0,
    @Query('take') take = 50,
    @Req() req: any
  ) {
    return this.callsService.getCallHistory(req.user.id, skip, take);
  }

  @Get('missed')
  async getMissedCalls(@Req() req: any) {
    return this.callsService.getMissedCalls(req.user.id);
  }

  @Post(':id/quality')
  async updateCallQuality(
    @Param('id') callId: string,
    @Body('quality') quality: string
  ) {
    return this.callsService.updateCallQuality(callId, quality);
  }

  @Post(':id/statistics')
  async recordCallStatistics(
    @Param('id') callId: string,
    @Body() statistics: any
  ) {
    return this.callsService.recordCallStatistics(callId, statistics);
  }

  @Get(':id/statistics')
  async getCallStats(@Param('id') callId: string) {
    return this.callsService.getCallStats(callId);
  }
}
