import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { LivestreamService } from '../services/livestream.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/livestream',
})
export class LivestreamGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private viewerCounts = new Map<string, Set<string>>();

  constructor(private readonly livestreamService: LivestreamService) {}

  handleConnection(client: Socket) {
    const livestreamId = client.handshake.query.livestreamId;
    if (!livestreamId) {
      client.disconnect();
      return;
    }

    if (!this.viewerCounts.has(livestreamId as string)) {
      this.viewerCounts.set(livestreamId as string, new Set());
    }
    this.viewerCounts.get(livestreamId as string)?.add(client.id);
    console.log(`User connected to livestream ${livestreamId}`);
  }

  handleDisconnect(client: Socket) {
    const livestreamId = client.handshake.query.livestreamId;
    if (livestreamId) {
      this.viewerCounts.get(livestreamId as string)?.delete(client.id);
    }
  }

  @SubscribeMessage('joinLivestream')
  handleJoinLivestream(
    @MessageBody() data: { livestreamId: string },
    @ConnectedSocket() client: Socket
  ) {
    const room = `livestream:${data.livestreamId}`;
    client.join(room);

    const viewerCount = this.viewerCounts.get(data.livestreamId)?.size || 0;
    client.emit('viewerCount', { count: viewerCount });
    client.to(room).emit('viewerJoined', { count: viewerCount });
  }

  @SubscribeMessage('sendGift')
  handleSendGift(
    @MessageBody() data: { livestreamId: string; gift: any },
    @ConnectedSocket() client: Socket
  ) {
    const room = `livestream:${data.livestreamId}`;
    client.to(room).emit('giftReceived', {
      from: client.handshake.auth.userId,
      gift: data.gift,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('liveChat')
  handleLiveChat(
    @MessageBody() data: { livestreamId: string; message: string },
    @ConnectedSocket() client: Socket
  ) {
    const room = `livestream:${data.livestreamId}`;
    client.to(room).emit('chatMessage', {
      userId: client.handshake.auth.userId,
      message: data.message,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('like')
  handleLike(
    @MessageBody() data: { livestreamId: string },
    @ConnectedSocket() client: Socket
  ) {
    const room = `livestream:${data.livestreamId}`;
    client.to(room).emit('userLiked', {
      userId: client.handshake.auth.userId,
    });
  }
}
