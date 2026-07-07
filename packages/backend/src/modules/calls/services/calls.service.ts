import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { InitiateCallDto } from '../dtos/initiate-call.dto';

@Injectable()
export class CallsService {
  constructor(private readonly prisma: PrismaService) {}

  async initiateCall(initiateCallDto: InitiateCallDto, initiatorId: string) {
    const { recipientId, type, quality } = initiateCallDto;

    // Check if recipient exists and is not blocked
    const recipient = await this.prisma.user.findUnique({
      where: { id: recipientId },
    });

    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }

    // Check if recipient has blocked initiator (future feature)
    // const isBlocked = await this.checkIfBlocked(recipientId, initiatorId);
    // if (isBlocked) throw new BadRequestException('Recipient has blocked you');

    const call = await this.prisma.call.create({
      data: {
        initiatorId,
        recipientId,
        type,
        quality: quality || 'HD',
        status: 'INITIATED',
      },
      include: {
        initiator: { include: { profile: true } },
        recipient: { include: { profile: true } },
      },
    });

    return call;
  }

  async acceptCall(callId: string, userId: string) {
    const call = await this.prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.recipientId !== userId) {
      throw new BadRequestException('Only the recipient can accept this call');
    }

    return this.prisma.call.update({
      where: { id: callId },
      data: {
        status: 'ACCEPTED',
        startedAt: new Date(),
      },
      include: {
        initiator: { include: { profile: true } },
        recipient: { include: { profile: true } },
      },
    });
  }

  async declineCall(callId: string, userId: string) {
    const call = await this.prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.recipientId !== userId) {
      throw new BadRequestException('Only the recipient can decline this call');
    }

    return this.prisma.call.update({
      where: { id: callId },
      data: { status: 'DECLINED' },
    });
  }

  async endCall(callId: string, userId: string) {
    const call = await this.prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.initiatorId !== userId && call.recipientId !== userId) {
      throw new BadRequestException('You are not part of this call');
    }

    const duration = call.startedAt
      ? Math.floor((new Date().getTime() - call.startedAt.getTime()) / 1000)
      : 0;

    return this.prisma.call.update({
      where: { id: callId },
      data: {
        status: 'ENDED',
        duration,
        endedAt: new Date(),
      },
    });
  }

  async getCallHistory(userId: string, skip = 0, take = 50) {
    return this.prisma.call.findMany({
      where: {
        OR: [
          { initiatorId: userId },
          { recipientId: userId },
        ],
      },
      include: {
        initiator: { include: { profile: true } },
        recipient: { include: { profile: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async getMissedCalls(userId: string) {
    return this.prisma.call.findMany({
      where: {
        recipientId: userId,
        status: 'MISSED',
      },
      include: {
        initiator: { include: { profile: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCallQuality(callId: string, quality: string) {
    return this.prisma.call.update({
      where: { id: callId },
      data: { quality },
    });
  }

  async recordCallStatistics(callId: string, statistics: any) {
    const call = await this.prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      throw new NotFoundException('Call not found');
    }

    return this.prisma.callStatistics.upsert({
      where: { callId },
      update: statistics,
      create: {
        callId,
        ...statistics,
      },
    });
  }

  async getCallStats(callId: string) {
    return this.prisma.callStatistics.findUnique({
      where: { callId },
    });
  }
}
