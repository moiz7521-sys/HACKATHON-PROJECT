import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface LiveEvent {
  type: string;
  userName: string;
  workoutTitle?: string;
  postureScore?: number;
  timestamp: string;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  liveEvents: LiveEvent[];
  emitPostureStream: (metrics: any) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);

  useEffect(() => {
    // Initialize Socket.io connection on same window host
    const socketInstance = io(window.location.origin, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      console.log('⚡ Socket.IO connected:', socketInstance.id);
      setIsConnected(true);

      if (user) {
        socketInstance.emit('join_room', { role: user.role, userId: user.id });
      }
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('live_tracking_update', (data: LiveEvent) => {
      setLiveEvents(prev => [data, ...prev.slice(0, 19)]);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && isConnected && user) {
      socket.emit('join_room', { role: user.role, userId: user.id });
    }
  }, [user, socket, isConnected]);

  const emitPostureStream = (metrics: any) => {
    if (socket && isConnected && user) {
      socket.emit('live_posture_stream', {
        userId: user.id,
        userName: user.name,
        ...metrics
      });
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, liveEvents, emitPostureStream }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
