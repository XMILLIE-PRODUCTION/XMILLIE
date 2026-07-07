import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';

export class SendMessageDto {
  @IsEnum(['TEXT', 'PHOTO', 'VIDEO', 'AUDIO', 'VOICE_NOTE', 'DOCUMENT', 'PDF', 'GIF', 'STICKER', 'EMOJI', 'CONTACT', 'LOCATION'])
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
  scheduledFor?: Date;
}
