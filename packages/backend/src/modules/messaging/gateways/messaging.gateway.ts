import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  GatewayMetadata,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { MessagingService } from '../services/messaging.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/messaging',
})
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(MessagingGateway.name);
  private userSockets = new Map<string, Set<string>>();
  private chatRooms = new Map<string, Set<string>>();

  constructor(private readonly messagingService: MessagingService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (!userId) {
      this.logger.warn('Client connected without userId');
      client.disconnect();
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)?.add(client.id);
    this.logger.log(`User ${userId} connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
      }
      this.logger.log(`User ${userId} disconnected: ${client.id}`);
    }
  }

  @SubscribeMessage('joinChat')
  handleJoinChat(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.join(chatRoom);
    if (!this.chatRooms.has(chatRoom)) {
      this.chatRooms.set(chatRoom, new Set());
    }
    this.chatRooms.get(chatRoom)?.add(client.id);
    client.to(chatRoom).emit('userJoined', {
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('leaveChat')
  handleLeaveChat(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.leave(chatRoom);
    const room = this.chatRooms.get(chatRoom);
    if (room) {
      room.delete(client.id);
      if (room.size === 0) {
        this.chatRooms.delete(chatRoom);
      }
    }
    client.to(chatRoom).emit('userLeft', {
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('sendMessage')
  handleSendMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('messageReceived', {
      ...data,
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('userTyping', {
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('stopTyping')
  handleStopTyping(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('userStoppedTyping', {
      userId: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('messageDelivered')
  handleMessageDelivered(
    @MessageBody() data: { messageId: string; chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('messageDelivered', {
      messageId: data.messageId,
      deliveredAt: new Date(),
    });
  }

  @SubscribeMessage('messageRead')
  handleMessageRead(
    @MessageBody() data: { messageId: string; chatId: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('messageRead', {
      messageId: data.messageId,
      userId: client.handshake.auth.userId,
      readAt: new Date(),
    });
  }

  @SubscribeMessage('reaction')
  handleReaction(
    @MessageBody() data: { messageId: string; chatId: string; emoji: string },
    @ConnectedSocket() client: Socket
  ) {
    const chatRoom = `chat:${data.chatId}`;
    client.to(chatRoom).emit('reactionAdded', {
      messageId: data.messageId,
      userId: client.handshake.auth.userId,
      emoji: data.emoji,
      timestamp: new Date(),
    });
  }
}
