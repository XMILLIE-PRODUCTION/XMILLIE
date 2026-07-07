import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Call, CallStatus, CallType } from '@prisma/client';

@Injectable()
export class CallRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createCall(data: {
    initiatorId: string;
    recipientId: string;
    type: 'VOICE' | 'VIDEO';
    roomId: string;
  }): Promise<Call> {
    return this.prisma.call.create({
      data: {
        initiatorId: data.initiatorId,
        recipientId: data.recipientId,
        type: data.type as CallType,
        roomId: data.roomId,
        status: 'RINGING',
        startedAt: null,
        endedAt: null,
      },
      include: {
        initiator: { select: { id: true, email: true, profile: true } },
        recipient: { select: { id: true, email: true, profile: true } },
      },
    });
  }

  async findCallById(id: string): Promise<Call | null> {
    return this.prisma.call.findUnique({
      where: { id },
      include: {
        initiator: { select: { id: true, email: true, profile: true } },
        recipient: { select: { id: true, email: true, profile: true } },
      },
    });
  }

  async findActiveCall(initiatorId: string, recipientId: string): Promise<Call | null> {
    return this.prisma.call.findFirst({
      where: {
        OR: [
          { initiatorId, recipientId },
          { initiatorId: recipientId, recipientId: initiatorId },
        ],
        status: { in: ['RINGING', 'ACTIVE'] },
      },
      include: {
        initiator: { select: { id: true, email: true, profile: true } },
        recipient: { select: { id: true, email: true, profile: true } },
      },
    });
  }

  async updateCallStatus(id: string, status: CallStatus): Promise<Call> {
    const data: any = { status };
    if (status === 'ACTIVE') {
      data.startedAt = new Date();
    } else if (status === 'ENDED' || status === 'REJECTED' || status === 'MISSED') {
      data.endedAt = new Date();
    }

    return this.prisma.call.update({
      where: { id },
      data,
      include: {
        initiator: { select: { id: true, email: true, profile: true } },
        recipient: { select: { id: true, email: true, profile: true } },
      },
    });
  }

  async getUserCallHistory(userId: string, skip: number = 0, take: number = 50): Promise<Call[]> {
    return this.prisma.call.findMany({
      where: {
        OR: [
          { initiatorId: userId },
          { recipientId: userId },
        ],
      },
      include: {
        initiator: { select: { id: true, email: true, profile: true } },
        recipient: { select: { id: true, email: true, profile: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async createCallRecord(data: {
    callId: string;
    duration: number;
    quality: string;
    bandwidth: number;
  }): Promise<any> {
    return this.prisma.callRecord.create({
      data: {
        callId: data.callId,
        duration: data.duration,
        quality: data.quality,
        bandwidth: data.bandwidth,
      },
    });
  }

  async recordCallMetrics(data: {
    callId: string;
    audioCodec: string;
    videoCodec: string;
    framerate: number;
    resolution: string;
    packetLoss: number;
    latency: number;
  }): Promise<any> {
    return this.prisma.callMetrics.create({
      data,
    });
  }
}
