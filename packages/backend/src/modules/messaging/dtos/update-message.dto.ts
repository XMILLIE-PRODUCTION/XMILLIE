import { IsString, IsOptional } from 'class-validator';

export class UpdateMessageDto {
  @IsString()
  content: string;

  @IsOptional()
  metadata?: any;
}
