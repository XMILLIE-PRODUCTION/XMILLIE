import { IsString, IsOptional, IsArray, IsEnum, IsDateString } from 'class-validator';

export class CreateMessageDto {
  @IsEnum([
    'TEXT',
    'IMAGE',
    'VIDEO',
    'AUDIO',
    'VOICE_NOTE',
    'DOCUMENT',
    'PDF',
    'GIF',
    'STICKER',
    'EMOJI',
    'CONTACT',
    'LOCATION',
    'POLL',
  ])
  type: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsArray()
  mediaUrls?: string[];

  @IsOptional()
  @IsString()
  replyToId?: string;

  @IsOptional()
  @IsString()
  encryptedContent?: string;

  @IsOptional()
  metadata?: any;

  @IsOptional()
  @IsDateString()
  scheduledFor?: Date;
}
