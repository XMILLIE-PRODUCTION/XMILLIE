import { IsString, IsEnum, IsOptional } from 'class-validator';

export class InitiateCallDto {
  @IsString()
  recipientId: string;

  @IsEnum(['VOICE', 'VIDEO'])
  type: string;

  @IsOptional()
  @IsEnum(['LOW', 'MEDIUM', 'HD', 'ULTRA_HD'])
  quality?: string;
}
