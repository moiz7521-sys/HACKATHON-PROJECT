import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

export function setupSocketIO(server: HttpServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    },
    path: '/socket.io'
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join user or admin rooms
    socket.on('join_room', (data) => {
      const { role, userId } = data || {};
      socket.join(role || 'user');
      if (userId) socket.join(`user_${userId}`);
    });

    // Real-time live posture tracking streaming metrics sync
    socket.on('live_posture_stream', (data) => {
      // Echo or broadcast posture metrics to user sessions / admin monitor
      socket.broadcast.emit('live_posture_metrics_sync', {
        socketId: socket.id,
        userId: data.userId,
        userName: data.userName || 'Member',
        score: data.score,
        neckAngle: data.neckAngle,
        shoulderTilt: data.shoulderTilt,
        timestamp: new Date().toISOString()
      });
    });

    // Client asking question via real-time socket chat
    socket.on('send_chat_message', async (data) => {
      socket.emit('chat_typing_status', { isTyping: true });
      // Routes or client can emit, server syncs
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}
