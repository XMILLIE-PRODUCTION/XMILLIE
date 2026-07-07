import { Injectable, Logger } from '@nestjs/common';
import * as twilio from 'twilio';

@Injectable()
export class TwilioService {
  private readonly logger = new Logger(TwilioService.name);
  private twilioClient: any;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const apiKey = process.env.TWILIO_API_KEY;
    const apiSecret = process.env.TWILIO_API_SECRET;

    if (accountSid && authToken) {
      this.twilioClient = twilio(accountSid, authToken);
    }

    this.logger.log('Twilio service initialized');
  }

  /**
   * Generate access token for WebRTC connection
   */
  async generateToken(
    userId: string,
    roomId: string,
    type: 'VOICE' | 'VIDEO'
  ): Promise<string> {
    try {
      const twilio = require('twilio');
      const AccessToken = twilio.jwt.AccessToken;
      const VideoGrant = twilio.jwt.AccessToken.VideoGrant;
      const VoiceGrant = twilio.jwt.AccessToken.VoiceGrant;

      const token = new AccessToken(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_API_KEY,
        process.env.TWILIO_API_SECRET
      );

      token.identity = userId;

      if (type === 'VIDEO') {
        token.addGrant(new VideoGrant({ room: roomId }));
      } else {
        token.addGrant(new VoiceGrant());
      }

      return token.toJwt();
    } catch (error) {
      this.logger.error('Failed to generate Twilio token:', error);
      throw error;
    }
  }

  /**
   * Create a conference room
   */
  async createConference(roomId: string) {
    try {
      const conference = await this.twilioClient.conferences.create({
        friendlyName: roomId,
        recordingTrack: 'both',
      });
      return conference;
    } catch (error) {
      this.logger.error('Failed to create conference:', error);
      throw error;
    }
  }

  /**
   * Record call
   */
  async startRecording(roomId: string) {
    try {
      this.logger.log(`Starting recording for room: ${roomId}`);
      // Implementation depends on Twilio recording setup
      return { status: 'recording_started', roomId };
    } catch (error) {
      this.logger.error('Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording
   */
  async stopRecording(roomId: string) {
    try {
      this.logger.log(`Stopping recording for room: ${roomId}`);
      // Implementation depends on Twilio recording setup
      return { status: 'recording_stopped', roomId };
    } catch (error) {
      this.logger.error('Failed to stop recording:', error);
      throw error;
    }
  }
}
