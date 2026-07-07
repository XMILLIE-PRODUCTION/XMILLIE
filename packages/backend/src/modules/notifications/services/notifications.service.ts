import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    actorId?: string;
    actorName?: string;
    actorAvatar?: string;
    contextType?: string;
    contextId?: string;
  }) {
    return this.prisma.notification.create({
      data,
    });
  }

  async getNotifications(userId: string, skip = 0, take = 50) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async getUnreadNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification || notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async deleteNotification(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification || notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async notifyUser(
    userId: string,
    type: string,
    title: string,
    message: string,
    data?: any
  ) {
    const notification = await this.createNotification({
      userId,
      type,
      title,
      message,
      ...data,
    });

    // Emit notification via WebSocket
    // This will be handled by NotificationsGateway

    return notification;
  }

  async notifyFollowers(userId: string, type: string, title: string, message: string) {
    const followers = await this.prisma.follow.findMany({
      where: { followingId: userId },
      select: { followerId: true },
    });

    for (const follower of followers) {
      await this.createNotification({
        userId: follower.followerId,
        type,
        title,
        message,
        actorId: userId,
      });
    }
  }

  async notifyFans(userId: string, type: string, title: string, message: string) {
    const fans = await this.prisma.fanRelationship.findMany({
      where: { creatorId: userId, isActive: true },
      select: { fanId: true },
    });

    for (const fan of fans) {
      await this.createNotification({
        userId: fan.fanId,
        type,
        title,
        message,
        actorId: userId,
      });
    }
  }
}
