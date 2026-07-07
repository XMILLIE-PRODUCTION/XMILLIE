import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { CallRepository } from '../repositories/call.repository';
import { TwilioService } from '../integrations/twilio.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CallService {
  constructor(
    private readonly callRepository: CallRepository,
    private readonly twilioService: TwilioService
  ) {}

  /**
   * Initiate a voice or video call
   */
  async initiateCall(initiatorId: string, recipientId: string, type: 'VOICE' | 'VIDEO') {
    if (initiatorId === recipientId) {
      throw new BadRequestException('Cannot call yourself');
    }

    // Check for existing active call
    const existingCall = await this.callRepository.findActiveCall(initiatorId, recipientId);
    if (existingCall) {
      throw new ConflictException('A call is already active between these users');
    }

    // Generate unique room ID
    const roomId = `call-${uuidv4()}`;

    // Create call record
    const call = await this.callRepository.createCall({
      initiatorId,
      recipientId,
      type,
      roomId,
    });

    // Generate Twilio token for initiator
    const initiatorToken = await this.twilioService.generateToken(
      initiatorId,
      roomId,
      type
    );

    return {
      call,
      roomId,
      initiatorToken,
    };
  }

  /**
   * Accept an incoming call
   */
  async acceptCall(callId: string, userId: string) {
    const call = await this.callRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.recipientId !== userId) {
      throw new ForbiddenException('You are not the recipient of this call');
    }

    // Update call status
    const updatedCall = await this.callRepository.updateCallStatus(callId, 'ACTIVE');

    // Generate Twilio token for recipient
    const recipientToken = await this.twilioService.generateToken(
      userId,
      call.roomId,
      call.type as 'VOICE' | 'VIDEO'
    );

    return {
      call: updatedCall,
      recipientToken,
    };
  }

  /**
   * Reject an incoming call
   */
  async rejectCall(callId: string, userId: string) {
    const call = await this.callRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.recipientId !== userId) {
      throw new ForbiddenException('You are not the recipient of this call');
    }

    return this.callRepository.updateCallStatus(callId, 'REJECTED');
  }

  /**
   * End a call
   */
  async endCall(callId: string, userId: string) {
    const call = await this.callRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }

    if (call.initiatorId !== userId && call.recipientId !== userId) {
      throw new ForbiddenException('You are not part of this call');
    }

    const updatedCall = await this.callRepository.updateCallStatus(callId, 'ENDED');

    // Record call metrics
    if (updatedCall.startedAt) {
      const duration = Math.floor(
        (new Date().getTime() - updatedCall.startedAt.getTime()) / 1000
      );
      await this.callRepository.createCallRecord({
        callId,
        duration,
        quality: 'HD',
        bandwidth: 2500,
      });
    }

    return updatedCall;
  }

  /**
   * Get call by ID
   */
  async getCall(callId: string) {
    const call = await this.callRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }
    return call;
  }

  /**
   * Get user call history
   */
  async getCallHistory(userId: string, skip: number = 0, take: number = 50) {
    return this.callRepository.getUserCallHistory(userId, skip, take);
  }

  /**
   * Record call quality metrics
   */
  async recordMetrics(
    callId: string,
    metrics: {
      audioCodec: string;
      videoCodec?: string;
      framerate?: number;
      resolution?: string;
      packetLoss: number;
      latency: number;
    }
  ) {
    const call = await this.callRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }

    return this.callRepository.recordCallMetrics({
      callId,
      audioCodec: metrics.audioCodec,
      videoCodec: metrics.videoCodec || 'N/A',
      framerate: metrics.framerate || 0,
      resolution: metrics.resolution || 'N/A',
      packetLoss: metrics.packetLoss,
      latency: metrics.latency,
    });
  }

  /**
   * Get call statistics
   */
  async getCallStats(userId: string) {
    const callHistory = await this.callRepository.getUserCallHistory(userId, 0, 1000);

    const totalCalls = callHistory.length;
    const missedCalls = callHistory.filter((c) => c.status === 'MISSED').length;
    const completedCalls = callHistory.filter((c) => c.status === 'ENDED').length;
    const rejectedCalls = callHistory.filter((c) => c.status === 'REJECTED').length;

    let totalDuration = 0;
    for (const call of callHistory) {
      if (call.startedAt && call.endedAt) {
        totalDuration += Math.floor(
          (call.endedAt.getTime() - call.startedAt.getTime()) / 1000
        );
      }
    }

    const averageDuration =
      completedCalls > 0 ? Math.floor(totalDuration / completedCalls) : 0;

    return {
      totalCalls,
      completedCalls,
      missedCalls,
      rejectedCalls,
      totalDuration,
      averageDuration,
    };
  }
}
