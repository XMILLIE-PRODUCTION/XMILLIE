import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateMessageDto } from '../dtos/create-message.dto';
import { UpdateMessageDto } from '../dtos/update-message.dto';
import { Message, MessageStatus, MessageType } from '@prisma/client';

@Injectable()
export class MessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateMessageDto & { userId: string; chatId: string }): Promise<Message> {
    return this.prisma.message.create({
      data: {
        content: data.content,
        type: data.type as MessageType,
        userId: data.userId,
        chatId: data.chatId,
        mediaUrls: data.mediaUrls ? JSON.stringify(data.mediaUrls) : null,
        replyToId: data.replyToId,
        scheduledFor: data.scheduledFor,
        status: 'SENT',
        encryptedContent: data.encryptedContent,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
      include: {
        user: { select: { id: true, email: true, profile: true } },
        replyTo: true,
        reactions: true,
        readBy: true,
      },
    });
  }

  async findById(id: string): Promise<Message | null> {
    return this.prisma.message.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, profile: true } },
        replyTo: true,
        reactions: true,
        readBy: true,
      },
    });
  }

  async findByChatId(
    chatId: string,
    skip: number = 0,
    take: number = 50
  ): Promise<Message[]> {
    return this.prisma.message.findMany({
      where: {
        chatId,
        deletedAt: null,
      },
      include: {
        user: { select: { id: true, email: true, profile: true } },
        replyTo: true,
        reactions: true,
        readBy: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async update(id: string, data: UpdateMessageDto): Promise<Message> {
    return this.prisma.message.update({
      where: { id },
      data: {
        content: data.content,
        isEdited: true,
        updatedAt: new Date(),
      },
      include: {
        user: { select: { id: true, email: true, profile: true } },
        replyTo: true,
        reactions: true,
        readBy: true,
      },
    });
  }

  async delete(id: string): Promise<Message> {
    return this.prisma.message.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        content: '[Message deleted]',
      },
    });
  }

  async markAsRead(messageId: string, userId: string): Promise<void> {
    await this.prisma.messageRead.upsert({
      where: {
        userId_messageId: { userId, messageId },
      },
      create: { userId, messageId, readAt: new Date() },
      update: { readAt: new Date() },
    });
  }

  async addReaction(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<void> {
    await this.prisma.messageReaction.upsert({
      where: {
        userId_messageId_emoji: { userId, messageId, emoji },
      },
      create: { userId, messageId, emoji },
      update: { createdAt: new Date() },
    });
  }

  async removeReaction(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<void> {
    await this.prisma.messageReaction.delete({
      where: {
        userId_messageId_emoji: { userId, messageId, emoji },
      },
    });
  }

  async searchMessages(
    chatId: string,
    query: string,
    skip: number = 0,
    take: number = 20
  ): Promise<Message[]> {
    return this.prisma.message.findMany({
      where: {
        chatId,
        deletedAt: null,
        content: {
          contains: query,
          mode: 'insensitive',
        },
      },
      include: {
        user: { select: { id: true, email: true, profile: true } },
        replyTo: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async getUnreadCount(chatId: string, userId: string): Promise<number> {
    const result = await this.prisma.message.count({
      where: {
        chatId,
        readBy: {
          none: {
            userId,
          },
        },
      },
    });
    return result;
  }
}
