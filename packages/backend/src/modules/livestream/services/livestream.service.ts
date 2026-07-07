import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateLivestreamsDto } from '../dtos/create-livestream.dto';

@Injectable()
export class LivestreamService {
  constructor(private readonly prisma: PrismaService) {}

  async createLivestream(createLivestreamsDto: CreateLivestreamsDto, userId: string) {
    const { title, description, category, scheduledStartAt } = createLivestreamsDto;

    // Create chat for livestream
    const chat = await this.prisma.chat.create({
      data: {
        type: 'BROADCAST',
        name: title,
        createdBy: userId,
        members: {
          create: [{ userId }],
        },
      },
    });

    const livestream = await this.prisma.livestream.create({
      data: {
        userId,
        title,
        description,
        category,
        scheduledStartAt,
        chatId: chat.id,
        status: scheduledStartAt ? 'SCHEDULED' : 'LIVE',
      },
      include: {
        user: { include: { profile: true } },
        chat: true,
        analytics: true,
      },
    });

    // Create analytics
    await this.prisma.livestreamAnalytics.create({
      data: { livestreamId: livestream.id },
    });

    return livestream;
  }

  async startLivestream(livestreamId: string, userId: string) {
    const livestream = await this.prisma.livestream.findUnique({
      where: { id: livestreamId },
    });

    if (!livestream) {
      throw new NotFoundException('Livestream not found');
    }

    if (livestream.userId !== userId) {
      throw new BadRequestException('Only the creator can start this livestream');
    }

    return this.prisma.livestream.update({
      where: { id: livestreamId },
      data: {
        status: 'LIVE',
        startedAt: new Date(),
      },
    });
  }

  async endLivestream(livestreamId: string, userId: string) {
    const livestream = await this.prisma.livestream.findUnique({
      where: { id: livestreamId },
    });

    if (!livestream) {
      throw new NotFoundException('Livestream not found');
    }

    if (livestream.userId !== userId) {
      throw new BadRequestException('Only the creator can end this livestream');
    }

    const duration = livestream.startedAt
      ? Math.floor((new Date().getTime() - livestream.startedAt.getTime()) / 1000)
      : 0;

    return this.prisma.livestream.update({
      where: { id: livestreamId },
      data: {
        status: 'ENDED',
        duration,
        endedAt: new Date(),
      },
    });
  }

  async getLivestreams(category?: string, skip = 0, take = 50) {
    return this.prisma.livestream.findMany({
      where: {
        status: 'LIVE',
        ...(category && { category }),
      },
      include: {
        user: { include: { profile: true } },
        analytics: true,
      },
      orderBy: { startedAt: 'desc' },
      skip,
      take,
    });
  }

  async getLivestream(livestreamId: string) {
    return this.prisma.livestream.findUnique({
      where: { id: livestreamId },
      include: {
        user: { include: { profile: true } },
        chat: true,
        analytics: true,
        guests: true,
        moderators: true,
      },
    });
  }

  async sendGift(livestreamId: string, senderId: string, giftData: any) {
    const gift = await this.prisma.livestreamGift.create({
      data: {
        livestreamId,
        senderId,
        ...giftData,
      },
    });

    // Update livestream gift count and earnings
    const livestream = await this.prisma.livestream.findUnique({
      where: { id: livestreamId },
    });

    if (livestream) {
      await this.prisma.livestream.update({
        where: { id: livestreamId },
        data: {
          totalGifts: livestream.totalGifts + giftData.quantity,
          totalEarnings: livestream.totalEarnings + giftData.totalValue,
        },
      });
    }

    return gift;
  }

  async addGuest(livestreamId: string, guestId: string) {
    return this.prisma.livestreamGuest.create({
      data: {
        livestreamId,
        userId: guestId,
      },
    });
  }

  async addModerator(livestreamId: string, userId: string, creatorId: string) {
    const livestream = await this.prisma.livestream.findUnique({
      where: { id: livestreamId },
    });

    if (livestream?.userId !== creatorId) {
      throw new BadRequestException('Only the creator can add moderators');
    }

    return this.prisma.livestreamModerator.create({
      data: {
        livestreamId,
        userId,
      },
    });
  }

  async updateViewerCount(livestreamId: string, viewersCount: number) {
    const livestream = await this.prisma.livestream.findUnique({
      where: { id: livestreamId },
    });

    if (!livestream) {
      throw new NotFoundException('Livestream not found');
    }

    const newPeakViewers = Math.max(livestream.peakViewers, viewersCount);

    return this.prisma.livestream.update({
      where: { id: livestreamId },
      data: {
        viewersCount,
        peakViewers: newPeakViewers,
      },
    });
  }

  async getAnalytics(livestreamId: string) {
    return this.prisma.livestreamAnalytics.findUnique({
      where: { livestreamId },
    });
  }
}
