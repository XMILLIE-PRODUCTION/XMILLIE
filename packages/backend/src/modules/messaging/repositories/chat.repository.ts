import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateChatDto } from '../dtos/create-chat.dto';
import { Chat, ChatMember } from '@prisma/client';

@Injectable()
export class ChatRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createChat(data: CreateChatDto & { createdBy: string }): Promise<Chat> {
    return this.prisma.chat.create({
      data: {
        type: data.type,
        name: data.name,
        description: data.description,
        icon: data.icon,
        createdBy: data.createdBy,
        members: {
          create: [
            { userId: data.createdBy, role: 'ADMIN' },
            ...data.memberIds.map((id) => ({ userId: id, role: 'MEMBER' })),
          ],
        },
      },
      include: {
        members: { include: { user: true } },
      },
    });
  }

  async findChatById(id: string): Promise<Chat | null> {
    return this.prisma.chat.findUnique({
      where: { id },
      include: {
        members: { include: { user: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async getUserChats(userId: string, skip: number = 0, take: number = 50): Promise<Chat[]> {
    return this.prisma.chat.findMany({
      where: {
        members: {
          some: {
            userId,
            left: false,
          },
        },
      },
      include: {
        members: { include: { user: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take,
    });
  }

  async addMember(
    chatId: string,
    userId: string,
    role: string = 'MEMBER'
  ): Promise<ChatMember> {
    return this.prisma.chatMember.create({
      data: {
        chatId,
        userId,
        role,
      },
      include: { user: true },
    });
  }

  async removeMember(chatId: string, userId: string): Promise<ChatMember> {
    return this.prisma.chatMember.update({
      where: {
        userId_chatId: { userId, chatId },
      },
      data: { left: true, leftAt: new Date() },
      include: { user: true },
    });
  }

  async updateChat(
    id: string,
    data: Partial<CreateChatDto>
  ): Promise<Chat> {
    return this.prisma.chat.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        icon: data.icon,
      },
      include: { members: { include: { user: true } } },
    });
  }

  async muteChat(chatId: string, userId: string, until?: Date): Promise<void> {
    await this.prisma.chatMember.update({
      where: {
        userId_chatId: { userId, chatId },
      },
      data: { mutedUntil: until },
    });
  }

  async pinMessage(chatId: string, messageId: string): Promise<void> {
    await this.prisma.pinnedMessage.upsert({
      where: {
        messageId_chatId: { messageId, chatId },
      },
      create: { messageId, chatId },
      update: { updatedAt: new Date() },
    });
  }

  async unpinMessage(messageId: string, chatId: string): Promise<void> {
    await this.prisma.pinnedMessage.delete({
      where: {
        messageId_chatId: { messageId, chatId },
      },
    });
  }
}
