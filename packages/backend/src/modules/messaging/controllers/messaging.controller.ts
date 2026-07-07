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
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { MessagingService } from '../services/messaging.service';
import { CreateChatDto } from '../dtos/create-chat.dto';
import { SendMessageDto } from '../dtos/send-message.dto';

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
    @Query('skip') skip = 0,
    @Query('take') take = 50,
    @Req() req: any
  ) {
    return this.messagingService.getChats(req.user.id, skip, take);
  }

  @Get('chats/:id')
  async getChat(@Param('id') chatId: string, @Req() req: any) {
    return this.messagingService.getChat(chatId, req.user.id);
  }

  @Post('chats/:id/messages')
  async sendMessage(
    @Param('id') chatId: string,
    @Body() sendMessageDto: SendMessageDto,
    @Req() req: any
  ) {
    return this.messagingService.sendMessage(chatId, sendMessageDto, req.user.id);
  }

  @Get('chats/:id/messages')
  async getMessages(
    @Param('id') chatId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 50,
    @Req() req: any
  ) {
    return this.messagingService.getMessages(chatId, req.user.id, skip, take);
  }

  @Post('chats/:id/messages/read')
  async markMessagesAsRead(
    @Param('id') chatId: string,
    @Body('messageIds') messageIds: string[],
    @Req() req: any
  ) {
    return this.messagingService.markMessagesAsRead(chatId, req.user.id, messageIds);
  }

  @Put('messages/:id')
  async editMessage(
    @Param('id') messageId: string,
    @Body('content') content: string,
    @Req() req: any
  ) {
    return this.messagingService.editMessage(messageId, req.user.id, content);
  }

  @Delete('messages/:id')
  async deleteMessage(
    @Param('id') messageId: string,
    @Query('forEveryone') forEveryone = false,
    @Req() req: any
  ) {
    return this.messagingService.deleteMessage(messageId, req.user.id, forEveryone);
  }

  @Post('chats/:id/messages/:messageId/pin')
  async pinMessage(
    @Param('id') chatId: string,
    @Param('messageId') messageId: string,
    @Req() req: any
  ) {
    return this.messagingService.pinMessage(chatId, messageId, req.user.id);
  }

  @Get('chats/:id/search')
  async searchMessages(
    @Param('id') chatId: string,
    @Query('q') query: string,
    @Query('skip') skip = 0,
    @Query('take') take = 20,
    @Req() req: any
  ) {
    return this.messagingService.searchMessages(chatId, req.user.id, query, skip, take);
  }

  @Post('chats/:id/mute')
  async muteChat(
    @Param('id') chatId: string,
    @Body('until') until: Date,
    @Req() req: any
  ) {
    return this.messagingService.muteChat(chatId, req.user.id, until);
  }

  @Post('chats/:id/archive')
  async archiveChat(@Param('id') chatId: string, @Req() req: any) {
    return this.messagingService.archiveChat(chatId, req.user.id);
  }
}
