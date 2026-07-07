import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { CallsService } from '../services/calls.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/calls',
})
export class CallsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private userSockets = new Map<string, Set<string>>();
  private callRooms = new Map<string, Set<string>>();

  constructor(private readonly callsService: CallsService) {}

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
    console.log(`User ${userId} connected for calls: ${client.id}`);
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

  @SubscribeMessage('callInitiated')
  handleCallInitiated(
    @MessageBody() data: { callId: string; recipientId: string },
    @ConnectedSocket() client: Socket
  ) {
    const recipientSockets = this.userSockets.get(data.recipientId);
    if (recipientSockets) {
      recipientSockets.forEach((socketId) => {
        client.to(socketId).emit('incomingCall', {
          callId: data.callId,
          from: client.handshake.auth.userId,
        });
      });
    }
  }

  @SubscribeMessage('joinCall')
  handleJoinCall(
    @MessageBody() data: { callId: string },
    @ConnectedSocket() client: Socket
  ) {
    const callRoom = `call:${data.callId}`;
    client.join(callRoom);

    if (!this.callRooms.has(callRoom)) {
      this.callRooms.set(callRoom, new Set());
    }
    this.callRooms.get(callRoom)?.add(client.id);

    client.to(callRoom).emit('userJoined', {
      userId: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('leaveCall')
  handleLeaveCall(
    @MessageBody() data: { callId: string },
    @ConnectedSocket() client: Socket
  ) {
    const callRoom = `call:${data.callId}`;
    client.leave(callRoom);

    const room = this.callRooms.get(callRoom);
    if (room) {
      room.delete(client.id);
      if (room.size === 0) {
        this.callRooms.delete(callRoom);
      }
    }

    client.to(callRoom).emit('userLeft', {
      userId: client.handshake.auth.userId,
    });
  }

  @SubscribeMessage('offerSDP')
  handleOfferSDP(
    @MessageBody() data: { callId: string; sdp: string },
    @ConnectedSocket() client: Socket
  ) {
    const callRoom = `call:${data.callId}`;
    client.to(callRoom).emit('offerSDP', { sdp: data.sdp });
  }

  @SubscribeMessage('answerSDP')
  handleAnswerSDP(
    @MessageBody() data: { callId: string; sdp: string },
    @ConnectedSocket() client: Socket
  ) {
    const callRoom = `call:${data.callId}`;
    client.to(callRoom).emit('answerSDP', { sdp: data.sdp });
  }

  @SubscribeMessage('iceCandidate')
  handleICECandidate(
    @MessageBody() data: { callId: string; candidate: any },
    @ConnectedSocket() client: Socket
  ) {
    const callRoom = `call:${data.callId}`;
    client.to(callRoom).emit('iceCandidate', { candidate: data.candidate });
  }

  @SubscribeMessage('callStats')
  handleCallStats(
    @MessageBody() data: { callId: string; stats: any },
    @ConnectedSocket() client: Socket
  ) {
    // Store call statistics for later retrieval
    this.callsService.recordCallStatistics(data.callId, data.stats);
  }
}
