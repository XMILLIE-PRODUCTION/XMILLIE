# Messaging System

Real-time messaging system with encryption, reactions, and advanced features.

## Features

- ✅ Real-time messaging with WebSocket
- ✅ Message encryption (AES-256-CBC)
- ✅ Chat management (1-to-1, groups, communities)
- ✅ Message reactions (emoji)
- ✅ Message search
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Pin messages
- ✅ Mute notifications
- ✅ Member management
- ✅ Message editing & deletion
- ✅ Media support (images, videos, documents)
- ✅ Voice notes
- ✅ Location sharing

## API Endpoints

### Chats
- `POST /messaging/chats` - Create chat
- `GET /messaging/chats` - List user chats
- `GET /messaging/chats/:id` - Get chat details
- `POST /messaging/chats/:id/members` - Add member
- `DELETE /messaging/chats/:id/members/:userId` - Remove member
- `POST /messaging/chats/:id/mute` - Mute chat
- `POST /messaging/chats/:id/pin/:messageId` - Pin message
- `GET /messaging/chats/:id/unread` - Get unread count

### Messages
- `POST /messaging/chats/:id/messages` - Send message
- `GET /messaging/chats/:id/messages` - Get messages
- `POST /messaging/chats/:id/search` - Search messages
- `PUT /messaging/messages/:id` - Edit message
- `DELETE /messaging/messages/:id` - Delete message
- `POST /messaging/messages/:id/read` - Mark as read
- `POST /messaging/messages/:id/reaction` - Add reaction
- `DELETE /messaging/messages/:id/reaction` - Remove reaction

## WebSocket Events

### Client to Server
- `joinChat` - Join a chat room
- `leaveChat` - Leave a chat room
- `sendMessage` - Send message
- `typing` - User typing
- `stopTyping` - User stopped typing
- `messageDelivered` - Message delivered
- `messageRead` - Message read
- `reaction` - Add reaction

### Server to Client
- `userJoined` - User joined chat
- `userLeft` - User left chat
- `messageReceived` - Message received
- `userTyping` - User typing
- `userStoppedTyping` - User stopped typing
- `messageDelivered` - Message delivered
- `messageRead` - Message read
- `reactionAdded` - Reaction added

## Setup

```bash
# Install dependencies
cd packages/backend
npm install

# Update .env with encryption key
ENCRYPTION_KEY=your-32-character-key-here

# Run migrations
npx prisma migrate dev

# Start development
npm run dev
```

## Security

- Messages encrypted with AES-256-CBC
- JWT authentication required
- Permission checks on all operations
- User isolation within chats
- Admin-only operations protected
