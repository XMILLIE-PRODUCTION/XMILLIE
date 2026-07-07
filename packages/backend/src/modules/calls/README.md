# Voice & Video Calls

Enterprise-grade voice and video calling with WebRTC, quality metrics, and call recording.

## Features

- ✅ 1-to-1 voice calls
- ✅ 1-to-1 video calls
- ✅ WebRTC P2P connection
- ✅ STUN/TURN servers
- ✅ Call history
- ✅ Call recording (Twilio integration)
- ✅ Quality metrics (latency, packet loss, bandwidth)
- ✅ Missed call detection
- ✅ Call statistics
- ✅ Real-time call status
- ✅ Incoming call notifications

## API Endpoints

- `POST /calls/initiate` - Start a call
- `POST /calls/:id/accept` - Accept call
- `POST /calls/:id/reject` - Reject call
- `POST /calls/:id/end` - End call
- `GET /calls/:id` - Get call details
- `GET /calls/history` - Call history
- `POST /calls/:id/metrics` - Record call metrics
- `GET /calls/stats/user` - User call statistics

## WebSocket Events

### Client to Server
- `call:initiate` - Start call
- `call:accept` - Accept incoming call
- `call:reject` - Reject call
- `call:end` - End call
- `call:offer` - WebRTC offer
- `call:answer` - WebRTC answer
- `call:icecandidate` - ICE candidate
- `call:statistics` - Send call metrics

### Server to Client
- `call:incoming` - Incoming call notification
- `call:accepted` - Call accepted
- `call:rejected` - Call rejected
- `call:ended` - Call ended
- `call:offer` - WebRTC offer
- `call:answer` - WebRTC answer
- `call:icecandidate` - ICE candidate

## Setup

```bash
# Install dependencies
cd packages/backend
npm install twilio

# Configure .env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_API_KEY=your_api_key
TWILIO_API_SECRET=your_api_secret
```

## Integration

Add to `app.module.ts`:

```typescript
import { CallModule } from './modules/calls/call.module';

@Module({
  imports: [
    // ... other modules
    CallModule,
  ],
})
export class AppModule {}
```
