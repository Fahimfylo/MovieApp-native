import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './client';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(): Socket {
  if (socket?.connected) return socket;

  AsyncStorage.getItem('mh_access_token').then((token) => {
    if (!token) return;

    socket = io(API_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected');
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });
  });

  return socket!;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function joinRoom(roomCode: string): void {
  socket?.emit('room:join', { roomCode });
}

export function leaveRoom(roomCode: string): void {
  socket?.emit('room:leave', { roomCode });
}

export function createRoomSocket(roomCode: string, movieId: string): void {
  socket?.emit('room:create', { roomCode, movieId });
}

export function emitPlay(roomCode: string, position: number): void {
  socket?.emit('playback:play', { roomCode, position });
}

export function emitPause(roomCode: string, position: number): void {
  socket?.emit('playback:pause', { roomCode, position });
}

export function emitSeek(roomCode: string, position: number): void {
  socket?.emit('playback:seek', { roomCode, position });
}

export function emitPlaybackRate(roomCode: string, playbackRate: number): void {
  socket?.emit('playback:rate', { roomCode, playbackRate });
}

export function emitChatMessage(roomCode: string, message: string): void {
  socket?.emit('chat:message', { roomCode, message });
}

export function emitSyncReport(roomCode: string, position: number): void {
  socket?.emit('user:sync-report', { roomCode, position });
}
