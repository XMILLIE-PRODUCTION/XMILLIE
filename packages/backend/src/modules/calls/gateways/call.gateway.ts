import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { CallService } from '../services/call.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/calls',
})
export class CallGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(CallGateway.name);
  private userSockets = new Map<string, Set<string>>();
  private callRooms = new Map<string, Set<string>>();

  constructor(private readonly callService: CallService) {}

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
    this.logger.log(`User ${userId} connected to calls: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
      }
      this.logger.log(`User ${userId} disconnected from calls: ${client.id}`);
    }
  }

  @SubscribeMessage('call:initiate')
  handleCallInitiate(
    @MessageBody() data: { recipientId: string; type: string },
    @ConnectedSocket() client: Socket
  ) {
    const recipientSockets = this.userSockets.get(data.recipientId);
    if (recipientSockets) {
      const callData = {
        initiatorId: client.handshake.auth.userId,
        type: data.type,
        timestamp: new Date(),
      };
      recipientSockets.forEach((socketId) => {
        const recipientClient = this.getUserSocket(socketId);
        if (recipientClient) {
          recipientClient.emit('call:incoming', callData);
        }
      });
    }
  }

  @SubscribeMessage('call:accept')
  handleCallAccept(
    @MessageBody() data: { callId: string; roomId: string },
    @ConnectedSocket() client: Socket
  ) {
    const roomId = data.roomId;
    client.join(roomId);
    if (!this.callRooms.has(roomId)) {
      this.callRooms.set(roomId, new Set());
    }
    this.callRooms.get(roomId)?.add(client.id);

    client.to(roomId).emit('call:accepted', {
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('call:reject')
  handleCallReject(
    @MessageBody() data: { callId: string },
    @ConnectedSocket() client: Socket
  ) {
    client.emit('call:rejected', {
      callId: data.callId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('call:end')
  handleCallEnd(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket
  ) {
    const roomId = data.roomId;
    client.to(roomId).emit('call:ended', {
      userId: client.handshake.auth.userId,
      timestamp: new Date(),
    });
    client.leave(roomId);
    const room = this.callRooms.get(roomId);
    if (room) {
      room.delete(client.id);
      if (room.size === 0) {
        this.callRooms.delete(roomId);
      }
    }
  }

  @SubscribeMessage('call:offer')
  handleOffer(
    @MessageBody() data: { roomId: string; offer: any },
    @ConnectedSocket() client: Socket
  ) {
    client.to(data.roomId).emit('call:offer', {
      offer: data.offer,
      from: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('call:answer')
  handleAnswer(
    @MessageBody() data: { roomId: string; answer: any },
    @ConnectedSocket() client: Socket
  ) {
    client.to(data.roomId).emit('call:answer', {
      answer: data.answer,
      from: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('call:icecandidate')
  handleIceCandidate(
    @MessageBody() data: { roomId: string; candidate: any },
    @ConnectedSocket() client: Socket
  ) {
    client.to(data.roomId).emit('call:icecandidate', {
      candidate: data.candidate,
      from: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('call:statistics')
  handleStatistics(
    @MessageBody() data: { callId: string; stats: any },
    @ConnectedSocket() client: Socket
  ) {
    this.logger.debug(`Call stats from ${client.handshake.auth.userId}: `, data.stats);
  }

  private getUserSocket(socketId: string): Socket | undefined {
    // Implementation depends on your socket storage mechanism
    return undefined;
  }
}
