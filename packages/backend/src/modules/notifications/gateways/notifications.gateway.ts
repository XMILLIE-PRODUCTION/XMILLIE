import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { NotificationsService } from '../services/notifications.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private userSockets = new Map<string, Set<string>>();

  constructor(private readonly notificationsService: NotificationsService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (!userId) {
      client.disconnect();
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)?.add(client.id);
    console.log(`User ${userId} connected for notifications: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
      }
    }
  }

  @SubscribeMessage('getNotifications')
  async handleGetNotifications(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.handshake.auth.userId;
    const notifications = await this.notificationsService.getNotifications(userId);
    client.emit('notificationsLoaded', { notifications });
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @MessageBody() data: { notificationId: string },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.handshake.auth.userId;
    await this.notificationsService.markAsRead(data.notificationId, userId);
    client.emit('notificationRead', { notificationId: data.notificationId });
  }

  /**
   * Broadcast notification to user
   */
  broadcastNotification(userId: string, notification: any) {
    const userSockets = this.userSockets.get(userId);
    if (userSockets) {
      userSockets.forEach((socketId) => {
        // Note: This is a simplified approach
        // In production, use socket.io server instance
      });
    }
  }
}
