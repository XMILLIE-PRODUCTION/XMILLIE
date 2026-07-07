import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';

export class CreateLivestreamsDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum([
    'GAMING',
    'MUSIC',
    'PODCAST',
    'EDUCATION',
    'BUSINESS',
    'FASHION',
    'BEAUTY',
    'TRAVEL',
    'SPORTS',
    'POLITICS',
    'TECHNOLOGY',
    'ENTERTAINMENT',
    'LIFESTYLE',
    'COOKING',
    'FITNESS',
    'ART',
    'OTHER',
  ])
  category: string;

  @IsOptional()
  @IsDateString()
  scheduledStartAt?: string;
}
