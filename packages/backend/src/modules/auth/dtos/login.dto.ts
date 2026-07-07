import { IsEmail, IsString, IsOptional } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  rememberDevice?: boolean;

  @IsOptional()
  ipAddress?: string;

  @IsOptional()
  userAgent?: string;
}
