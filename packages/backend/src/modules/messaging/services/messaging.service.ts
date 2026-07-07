import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { MessageRepository } from '../repositories/message.repository';
import { ChatRepository } from '../repositories/chat.repository';
import { CreateChatDto } from '../dtos/create-chat.dto';
import { CreateMessageDto } from '../dtos/create-message.dto';
import { UpdateMessageDto } from '../dtos/update-message.dto';
import * as crypto from 'crypto';

@Injectable()
export class MessagingService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatRepository: ChatRepository
  ) {}

  /**
   * Create a new chat
   */
  async createChat(createChatDto: CreateChatDto, userId: string) {
    if (createChatDto.type === 'ONE_TO_ONE' && createChatDto.memberIds.length !== 1) {
      throw new BadRequestException('One-to-one chat must have exactly one other member');
    }

    // Check for existing one-to-one chat
    if (createChatDto.type === 'ONE_TO_ONE') {
      // TODO: Check if chat already exists
    }

    return this.chatRepository.createChat({
      ...createChatDto,
      createdBy: userId,
    });
  }

  /**
   * Get all chats for a user
   */
  async getChats(userId: string, skip: number = 0, take: number = 50) {
    return this.chatRepository.getUserChats(userId, skip, take);
  }

  /**
   * Get a specific chat
   */
  async getChat(chatId: string) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    return chat;
  }

  /**
   * Send a message
   */
  async sendMessage(
    chatId: string,
    createMessageDto: CreateMessageDto,
    userId: string
  ) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Check if user is member of chat
    const isMember = chat.members.some((m) => m.userId === userId && !m.left);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    // Encrypt message content if needed
    const encryptedContent = this.encryptMessage(createMessageDto.content);

    const message = await this.messageRepository.create({
      ...createMessageDto,
      userId,
      chatId,
      encryptedContent,
    });

    return message;
  }

  /**
   * Get messages from a chat
   */
  async getMessages(
    chatId: string,
    userId: string,
    skip: number = 0,
    take: number = 50
  ) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const isMember = chat.members.some((m) => m.userId === userId && !m.left);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    return this.messageRepository.findByChatId(chatId, skip, take);
  }

  /**
   * Mark message as read
   */
  async markMessageAsRead(messageId: string, userId: string) {
    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    await this.messageRepository.markAsRead(messageId, userId);
  }

  /**
   * Edit a message
   */
  async editMessage(
    messageId: string,
    updateMessageDto: UpdateMessageDto,
    userId: string
  ) {
    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.userId !== userId) {
      throw new ForbiddenException('You can only edit your own messages');
    }

    return this.messageRepository.update(messageId, updateMessageDto);
  }

  /**
   * Delete a message
   */
  async deleteMessage(messageId: string, userId: string, forEveryone: boolean = false) {
    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.userId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    if (forEveryone) {
      return this.messageRepository.delete(messageId);
    } else {
      // TODO: Mark as deleted for current user only
    }
  }

  /**
   * Add reaction to message
   */
  async addReaction(messageId: string, userId: string, emoji: string) {
    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    await this.messageRepository.addReaction(messageId, userId, emoji);
  }

  /**
   * Remove reaction from message
   */
  async removeReaction(messageId: string, userId: string, emoji: string) {
    await this.messageRepository.removeReaction(messageId, userId, emoji);
  }

  /**
   * Search messages in a chat
   */
  async searchMessages(
    chatId: string,
    query: string,
    userId: string,
    skip: number = 0,
    take: number = 20
  ) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const isMember = chat.members.some((m) => m.userId === userId && !m.left);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    return this.messageRepository.searchMessages(chatId, query, skip, take);
  }

  /**
   * Add member to chat
   */
  async addMemberToChat(chatId: string, memberUserId: string, currentUserId: string) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Check if current user is admin
    const admin = chat.members.find((m) => m.userId === currentUserId);
    if (!admin || admin.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can add members');
    }

    return this.chatRepository.addMember(chatId, memberUserId);
  }

  /**
   * Remove member from chat
   */
  async removeMemberFromChat(chatId: string, memberUserId: string, currentUserId: string) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Check if current user is admin or is removing themselves
    const admin = chat.members.find((m) => m.userId === currentUserId);
    if (!admin || (admin.role !== 'ADMIN' && currentUserId !== memberUserId)) {
      throw new ForbiddenException('Only admins can remove members');
    }

    return this.chatRepository.removeMember(chatId, memberUserId);
  }

  /**
   * Mute chat notifications
   */
  async muteChat(chatId: string, userId: string, until?: Date) {
    await this.chatRepository.muteChat(chatId, userId, until);
  }

  /**
   * Pin message in chat
   */
  async pinMessage(chatId: string, messageId: string, userId: string) {
    const chat = await this.chatRepository.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const admin = chat.members.find((m) => m.userId === userId);
    if (!admin || admin.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can pin messages');
    }

    await this.chatRepository.pinMessage(chatId, messageId);
  }

  /**
   * Get unread count for chat
   */
  async getUnreadCount(chatId: string, userId: string): Promise<number> {
    return this.messageRepository.getUnreadCount(chatId, userId);
  }

  /**
   * Encrypt message content
   */
  private encryptMessage(content: string): string {
    const algorithm = 'aes-256-cbc';
    const key = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key', 'utf-8');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);

    let encrypted = cipher.update(content, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Decrypt message content
   */
  private decryptMessage(encryptedContent: string): string {
    const algorithm = 'aes-256-cbc';
    const key = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key', 'utf-8');
    const parts = encryptedContent.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const decipher = crypto.createDecipheriv(algorithm, key, iv);

    let decrypted = decipher.update(parts[1], 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
