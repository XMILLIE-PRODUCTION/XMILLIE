import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { NotificationsService } from '../services/notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getNotifications(
    @Query('skip') skip = 0,
    @Query('take') take = 50,
    @Req() req: any
  ) {
    return this.notificationsService.getNotifications(req.user.id, skip, take);
  }

  @Get('unread')
  async getUnreadNotifications(@Req() req: any) {
    return this.notificationsService.getUnreadNotifications(req.user.id);
  }

  @Post(':id/read')
  async markAsRead(@Param('id') notificationId: string, @Req() req: any) {
    return this.notificationsService.markAsRead(notificationId, req.user.id);
  }

  @Post('read-all')
  async markAllAsRead(@Req() req: any) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  @Delete(':id')
  async deleteNotification(@Param('id') notificationId: string, @Req() req: any) {
    return this.notificationsService.deleteNotification(notificationId, req.user.id);
  }
}
