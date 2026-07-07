import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { MessagingService } from '../services/messaging.service';
import { CreateChatDto } from '../dtos/create-chat.dto';
import { CreateMessageDto } from '../dtos/create-message.dto';
import { UpdateMessageDto } from '../dtos/update-message.dto';

@Controller('messaging')
@UseGuards(JwtAuthGuard)
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Post('chats')
  async createChat(@Body() createChatDto: CreateChatDto, @Req() req: any) {
    return this.messagingService.createChat(createChatDto, req.user.id);
  }

  @Get('chats')
  async getChats(
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 50,
    @Req() req: any
  ) {
    return this.messagingService.getChats(req.user.id, skip, take);
  }

  @Get('chats/:id')
  async getChat(@Param('id') chatId: string) {
    return this.messagingService.getChat(chatId);
  }

  @Post('chats/:id/messages')
  async sendMessage(
    @Param('id') chatId: string,
    @Body() createMessageDto: CreateMessageDto,
    @Req() req: any
  ) {
    return this.messagingService.sendMessage(chatId, createMessageDto, req.user.id);
  }

  @Get('chats/:id/messages')
  async getMessages(
    @Param('id') chatId: string,
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 50,
    @Req() req: any
  ) {
    return this.messagingService.getMessages(chatId, req.user.id, skip, take);
  }

  @Post('chats/:id/search')
  async searchMessages(
    @Param('id') chatId: string,
    @Body('query') query: string,
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 20,
    @Req() req: any
  ) {
    return this.messagingService.searchMessages(chatId, query, req.user.id, skip, take);
  }

  @Post('messages/:id/read')
  @HttpCode(200)
  async markAsRead(@Param('id') messageId: string, @Req() req: any) {
    await this.messagingService.markMessageAsRead(messageId, req.user.id);
    return { success: true };
  }

  @Put('messages/:id')
  async editMessage(
    @Param('id') messageId: string,
    @Body() updateMessageDto: UpdateMessageDto,
    @Req() req: any
  ) {
    return this.messagingService.editMessage(messageId, updateMessageDto, req.user.id);
  }

  @Delete('messages/:id')
  async deleteMessage(
    @Param('id') messageId: string,
    @Query('forEveryone') forEveryone: boolean = false,
    @Req() req: any
  ) {
    return this.messagingService.deleteMessage(messageId, req.user.id, forEveryone);
  }

  @Post('messages/:id/reaction')
  @HttpCode(200)
  async addReaction(
    @Param('id') messageId: string,
    @Body('emoji') emoji: string,
    @Req() req: any
  ) {
    await this.messagingService.addReaction(messageId, req.user.id, emoji);
    return { success: true };
  }

  @Delete('messages/:id/reaction')
  async removeReaction(
    @Param('id') messageId: string,
    @Query('emoji') emoji: string,
    @Req() req: any
  ) {
    await this.messagingService.removeReaction(messageId, req.user.id, emoji);
    return { success: true };
  }

  @Post('chats/:id/members')
  async addMember(
    @Param('id') chatId: string,
    @Body('userId') userId: string,
    @Req() req: any
  ) {
    return this.messagingService.addMemberToChat(chatId, userId, req.user.id);
  }

  @Delete('chats/:id/members/:userId')
  async removeMember(
    @Param('id') chatId: string,
    @Param('userId') userId: string,
    @Req() req: any
  ) {
    return this.messagingService.removeMemberFromChat(chatId, userId, req.user.id);
  }

  @Post('chats/:id/mute')
  @HttpCode(200)
  async muteChat(
    @Param('id') chatId: string,
    @Body('until') until: Date,
    @Req() req: any
  ) {
    await this.messagingService.muteChat(chatId, req.user.id, until);
    return { success: true };
  }

  @Post('chats/:id/pin/:messageId')
  @HttpCode(200)
  async pinMessage(
    @Param('id') chatId: string,
    @Param('messageId') messageId: string,
    @Req() req: any
  ) {
    await this.messagingService.pinMessage(chatId, messageId, req.user.id);
    return { success: true };
  }

  @Get('chats/:id/unread')
  async getUnreadCount(@Param('id') chatId: string, @Req() req: any) {
    const count = await this.messagingService.getUnreadCount(chatId, req.user.id);
    return { count };
  }
}
