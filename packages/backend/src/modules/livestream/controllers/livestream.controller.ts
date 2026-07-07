import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { LivestreamService } from '../services/livestream.service';
import { CreateLivestreamsDto } from '../dtos/create-livestream.dto';

@Controller('livestreams')
@UseGuards(JwtAuthGuard)
export class LivestreamController {
  constructor(private readonly livestreamService: LivestreamService) {}

  @Post()
  async createLivestream(
    @Body() createLivestreamsDto: CreateLivestreamsDto,
    @Req() req: any
  ) {
    return this.livestreamService.createLivestream(createLivestreamsDto, req.user.id);
  }

  @Post(':id/start')
  async startLivestream(@Param('id') livestreamId: string, @Req() req: any) {
    return this.livestreamService.startLivestream(livestreamId, req.user.id);
  }

  @Post(':id/end')
  async endLivestream(@Param('id') livestreamId: string, @Req() req: any) {
    return this.livestreamService.endLivestream(livestreamId, req.user.id);
  }

  @Get()
  async getLivestreams(
    @Query('category') category?: string,
    @Query('skip') skip = 0,
    @Query('take') take = 50
  ) {
    return this.livestreamService.getLivestreams(category, skip, take);
  }

  @Get(':id')
  async getLivestream(@Param('id') livestreamId: string) {
    return this.livestreamService.getLivestream(livestreamId);
  }

  @Post(':id/gift')
  async sendGift(
    @Param('id') livestreamId: string,
    @Body() giftData: any,
    @Req() req: any
  ) {
    return this.livestreamService.sendGift(livestreamId, req.user.id, giftData);
  }

  @Post(':id/guest')
  async addGuest(
    @Param('id') livestreamId: string,
    @Body('guestId') guestId: string,
    @Req() req: any
  ) {
    return this.livestreamService.addGuest(livestreamId, guestId);
  }

  @Post(':id/moderator')
  async addModerator(
    @Param('id') livestreamId: string,
    @Body('userId') userId: string,
    @Req() req: any
  ) {
    return this.livestreamService.addModerator(livestreamId, userId, req.user.id);
  }

  @Post(':id/viewers')
  async updateViewerCount(
    @Param('id') livestreamId: string,
    @Body('count') count: number
  ) {
    return this.livestreamService.updateViewerCount(livestreamId, count);
  }

  @Get(':id/analytics')
  async getAnalytics(@Param('id') livestreamId: string) {
    return this.livestreamService.getAnalytics(livestreamId);
  }
}
