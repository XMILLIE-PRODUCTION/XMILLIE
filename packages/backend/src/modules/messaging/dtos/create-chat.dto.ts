import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';

export class CreateChatDto {
  @IsEnum(['ONE_TO_ONE', 'GROUP', 'COMMUNITY', 'BUSINESS', 'BROADCAST'])
  type: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsArray()
  memberIds: string[];

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;
}
