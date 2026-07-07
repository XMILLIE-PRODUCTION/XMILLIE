import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AiService } from '../services/ai.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('correct-grammar')
  async correctGrammar(@Body('text') text: string) {
    return this.aiService.correctGrammar(text);
  }

  @Post('improve-writing')
  async improveWriting(@Body('text') text: string) {
    return this.aiService.improveWriting(text);
  }

  @Post('translate')
  async translateText(
    @Body('text') text: string,
    @Body('targetLanguage') targetLanguage: string
  ) {
    return this.aiService.translateText(text, targetLanguage);
  }

  @Post('generate-captions')
  async generateCaptions(@Body('mediaUrl') mediaUrl: string) {
    return this.aiService.generateCaptions(mediaUrl);
  }

  @Post('generate-hashtags')
  async generateHashtags(@Body('text') text: string, @Body('count') count = 10) {
    return this.aiService.generateHashtags(text, count);
  }

  @Post('generate-titles')
  async generateTitles(@Body('description') description: string, @Body('count') count = 5) {
    return this.aiService.generateTitles(description, count);
  }

  @Post('generate-descriptions')
  async generateDescriptions(@Body('title') title: string, @Body('count') count = 5) {
    return this.aiService.generateDescriptions(title, count);
  }

  @Post('generate-summary')
  async generateSummary(@Body('text') text: string) {
    return this.aiService.generateSummary(text);
  }

  @Post('improve-readability')
  async improveReadability(@Body('text') text: string) {
    return this.aiService.improveReadability(text);
  }

  @Post('generate-subtitles')
  async generateSubtitles(
    @Body('mediaUrl') mediaUrl: string,
    @Body('languages') languages?: string[]
  ) {
    return this.aiService.generateSubtitles(mediaUrl, languages);
  }

  @Post('detect-offensive')
  async detectOffensive(@Body('text') text: string) {
    return this.aiService.detectOffensiveLanguage(text);
  }

  @Post('detect-scams')
  async detectScams(@Body('text') text: string) {
    return this.aiService.detectScams(text);
  }

  @Post('detect-spam')
  async detectSpam(@Body('text') text: string) {
    return this.aiService.detectSpam(text);
  }

  @Post('detect-impersonation')
  async detectImpersonation(
    @Body('text') text: string,
    @Body('targetUserId') targetUserId: string
  ) {
    return this.aiService.detectImpersonation(text, targetUserId);
  }

  @Post('detect-suspicious-links')
  async detectSuspiciousLinks(@Body('text') text: string) {
    return this.aiService.detectSuspiciousLinks(text);
  }

  @Post('analyze-speech')
  async analyzeSpeech(@Body('mediaUrl') mediaUrl: string) {
    return this.aiService.analyzeSpeech(mediaUrl);
  }

  @Post('enhance-speech')
  async enhanceSpeechClarity(@Body('mediaUrl') mediaUrl: string) {
    return this.aiService.enhanceSpeechClarity(mediaUrl);
  }

  @Post('reduce-noise')
  async reduceBackgroundNoise(@Body('mediaUrl') mediaUrl: string) {
    return this.aiService.reduceBackgroundNoise(mediaUrl);
  }

  @Post('moderate')
  async moderateContent(@Body('content') content: string) {
    return this.aiService.moderateContent(content);
  }
}
