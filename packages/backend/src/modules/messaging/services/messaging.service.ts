import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateChatDto } from '../dtos/create-chat.dto';
import { SendMessageDto } from '../dtos/send-message.dto';

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  async createChat(createChatDto: CreateChatDto, userId: string) {
    const { type, name, memberIds, description } = createChatDto;

    // Validate members
    if (type === 'ONE_TO_ONE' && memberIds.length !== 1) {
      throw new BadRequestException('One-to-one chat must have exactly one other member');
    }

    // Check for existing one-to-one chat
    if (type === 'ONE_TO_ONE') {
      const existingChat = await this.prisma.chat.findFirst({
        where: {
          type: 'ONE_TO_ONE',
          members: {
            every: {
              userId: { in: [userId, memberIds[0]] },
            },
          },
        },
      });

      if (existingChat) {
        return existingChat;
      }
    }

    const chat = await this.prisma.chat.create({
      data: {
        type,
        name,
        description,
        createdBy: userId,
        members: {
          create: [
            { userId },
            ...memberIds.map((id) => ({ userId: id })),
          ],
        },
      },
      include: {
        members: true,
      },
    });

    return chat;
  }

  async getChats(userId: string, skip = 0, take = 50) {
    const chats = await this.prisma.chatMember.findMany({
      where: { userId },
      include: {
        chat: {
          include: {
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
      skip,
      take,
      orderBy: { joinedAt: 'desc' },
    });

    return chats.map((cm) => ({
      ...cm.chat,
      lastMessage: cm.chat.messages[0] || null,
    }));
  }

  async getChat(chatId: string, userId: string) {
    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        members: {
          include: { user: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Update last read
    await this.prisma.chatMember.update({
      where: { userId_chatId: { userId, chatId } },
      data: { lastReadAt: new Date() },
    });

    return chat;
  }

  async sendMessage(chatId: string, sendMessageDto: SendMessageDto, userId: string) {
    const { content, type, mediaUrls, replyToId, scheduledFor } = sendMessageDto;

    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    const message = await this.prisma.message.create({
      data: {
        userId,
        chatId,
        type,
        content,
        mediaUrls: JSON.stringify(mediaUrls || []),
        replyToId,
        scheduledFor,
        status: scheduledFor ? 'SENDING' : 'SENT',
      },
      include: {
        user: true,
        replyTo: true,
      },
    });

    return message;
  }

  async getMessages(chatId: string, userId: string, skip = 0, take = 50) {
    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    const messages = await this.prisma.message.findMany({
      where: { chatId },
      include: {
        user: true,
        replyTo: { include: { user: true } },
        readBy: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    return messages.reverse();
  }

  async markMessagesAsRead(chatId: string, userId: string, messageIds: string[]) {
    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    await Promise.all(
      messageIds.map((messageId) =>
        this.prisma.messageRead.upsert({
          where: { userId_messageId: { userId, messageId } },
          create: { userId, messageId },
          update: { readAt: new Date() },
        })
      )
    );

    return { success: true };
  }

  async editMessage(messageId: string, userId: string, content: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.userId !== userId) {
      throw new BadRequestException('Can only edit your own messages');
    }

    return this.prisma.message.update({
      where: { id: messageId },
      data: {
        content,
        isEdited: true,
        updatedAt: new Date(),
      },
    });
  }

  async deleteMessage(messageId: string, userId: string, forEveryone = false) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.userId !== userId) {
      throw new BadRequestException('Can only delete your own messages');
    }

    if (forEveryone) {
      return this.prisma.message.delete({
        where: { id: messageId },
      });
    } else {
      return this.prisma.message.update({
        where: { id: messageId },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });
    }
  }

  async pinMessage(chatId: string, messageId: string, userId: string) {
    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    return this.prisma.pinnedMessage.create({
      data: {
        messageId,
        chatId,
        pinnedBy: userId,
      },
    });
  }

  async searchMessages(chatId: string, userId: string, query: string, skip = 0, take = 20) {
    const isMember = await this.prisma.chatMember.findUnique({
      where: { userId_chatId: { userId, chatId } },
    });

    if (!isMember) {
      throw new BadRequestException('Not a member of this chat');
    }

    return this.prisma.message.findMany({
      where: {
        chatId,
        content: {
          contains: query,
          mode: 'insensitive',
        },
      },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async muteChat(chatId: string, userId: string, until: Date) {
    return this.prisma.chatMember.update({
      where: { userId_chatId: { userId, chatId } },
      data: { mutedUntil: until },
    });
  }

  async archiveChat(chatId: string, userId: string) {
    return this.prisma.chatMember.update({
      where: { userId_chatId: { userId, chatId } },
      data: { archivedAt: new Date() },
    });
  }
}
