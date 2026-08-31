import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types';
import { User } from '../models/User';
import { ChatMessage } from '../models/ChatMessage';
import { WatchParty } from '../models/WatchParty';
import {
  getRoom,
  addMember,
  removeMember,
  updatePlayback,
  markReconnecting,
  markConnected,
  transferHost,
} from '../services/roomState';
import { calculateDrift, getDriftAction } from '../utils/helpers';

interface AuthSocket extends Socket {
  userId?: string;
  userRole?: string;
}

const GRACE_PERIOD_MS = 30000;
const hostDisconnectTimers = new Map<string, NodeJS.Timeout>();

export function setupSocketHandlers(io: Server): void {
  io.use(async (socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token || typeof token !== 'string') {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
      const user = await User.findById(decoded.userId).select('role');
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = decoded.userId;
      socket.userRole = user.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`[Socket] Connected: ${socket.userId} (${socket.id})`);

    socket.on('room:create', async (data: { movieId: string; roomCode: string }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (room) {
          socket.emit('room:error', { message: 'Room code already exists' });
          return;
        }

        const { createRoom } = await import('../services/roomState');
        const newRoom = await createRoom(data.roomCode, socket.userId, data.movieId);
        await addMember(data.roomCode, socket.userId, socket.id);
        socket.join(data.roomCode);

        await WatchParty.create({
          roomCode: data.roomCode,
          hostId: socket.userId,
          movieId: data.movieId,
          memberIds: [socket.userId],
          status: 'active',
        });

        socket.emit('room:state', newRoom);
        console.log(`[Socket] Room created: ${data.roomCode} by ${socket.userId}`);
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to create room' });
      }
    });

    socket.on('room:join', async (data: { roomCode: string }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room) {
          socket.emit('room:error', { message: 'Room not found' });
          return;
        }

        const updatedRoom = await addMember(data.roomCode, socket.userId, socket.id);
        socket.join(data.roomCode);

        await WatchParty.findOneAndUpdate(
          { roomCode: data.roomCode, status: 'active' },
          { $addToSet: { memberIds: socket.userId } }
        );

        io.to(data.roomCode).emit('room:state', updatedRoom);
        io.to(data.roomCode).emit('user:joined', {
          userId: socket.userId,
          members: updatedRoom?.members,
        });

        if (hostDisconnectTimers.has(data.roomCode)) {
          clearTimeout(hostDisconnectTimers.get(data.roomCode)!);
          hostDisconnectTimers.delete(data.roomCode);
          io.to(data.roomCode).emit('party:host-changed', {
            hostId: updatedRoom?.hostId,
          });
        }

        console.log(`[Socket] User ${socket.userId} joined room ${data.roomCode}`);
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to join room' });
      }
    });

    socket.on('room:leave', async (data: { roomCode: string }) => {
      try {
        if (!socket.userId) return;

        const { room, wasHost } = await removeMember(data.roomCode, socket.userId);
        socket.leave(data.roomCode);

        if (room && Object.keys(room.members).length > 0) {
          if (wasHost) {
            const newHostId = await transferHost(data.roomCode);
            if (newHostId) {
              io.to(data.roomCode).emit('party:host-changed', { hostId: newHostId });
            }
          }
          const updatedRoom = await getRoom(data.roomCode);
          io.to(data.roomCode).emit('room:state', updatedRoom);
          io.to(data.roomCode).emit('user:left', { userId: socket.userId });
        } else {
          const { deleteRoom: delRoom } = await import('../services/roomState');
          await delRoom(data.roomCode);
          await WatchParty.findOneAndUpdate(
            { roomCode: data.roomCode, status: 'active' },
            { status: 'ended', endedAt: new Date() }
          );
        }
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to leave room' });
      }
    });

    socket.on('playback:play', async (data: { roomCode: string; position: number }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room) return;

        if (room.hostId !== socket.userId) {
          socket.emit('room:error', { message: 'Only host can control playback' });
          return;
        }

        const updated = await updatePlayback(data.roomCode, {
          isPlaying: true,
          position: data.position,
        });

        io.to(data.roomCode).emit('playback:play', {
          position: data.position,
          serverTime: Date.now(),
          playbackRate: updated?.playbackRate || 1,
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to process play' });
      }
    });

    socket.on('playback:pause', async (data: { roomCode: string; position: number }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room) return;

        if (room.hostId !== socket.userId) {
          socket.emit('room:error', { message: 'Only host can control playback' });
          return;
        }

        await updatePlayback(data.roomCode, {
          isPlaying: false,
          position: data.position,
        });

        io.to(data.roomCode).emit('playback:pause', {
          position: data.position,
          serverTime: Date.now(),
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to process pause' });
      }
    });

    socket.on('playback:seek', async (data: { roomCode: string; position: number }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room) return;

        if (room.hostId !== socket.userId) {
          socket.emit('room:error', { message: 'Only host can control playback' });
          return;
        }

        await updatePlayback(data.roomCode, { position: data.position });

        io.to(data.roomCode).emit('playback:seek', {
          position: data.position,
          serverTime: Date.now(),
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to process seek' });
      }
    });

    socket.on('playback:rate', async (data: { roomCode: string; playbackRate: number }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room) return;

        if (room.hostId !== socket.userId) {
          socket.emit('room:error', { message: 'Only host can control playback' });
          return;
        }

        await updatePlayback(data.roomCode, { playbackRate: data.playbackRate });

        io.to(data.roomCode).emit('playback:rate', {
          playbackRate: data.playbackRate,
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to change playback rate' });
      }
    });

    socket.on('chat:message', async (data: { roomCode: string; message: string }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room || !room.members[socket.userId]) return;

        const user = await User.findById(socket.userId).select('name avatar');
        if (!user) return;

        const chatMsg = await ChatMessage.create({
          roomCode: data.roomCode,
          userId: socket.userId,
          message: data.message,
        });

        io.to(data.roomCode).emit('chat:message', {
          id: chatMsg._id,
          userId: socket.userId,
          userName: user.name,
          userAvatar: user.avatar,
          text: data.message,
          timestamp: new Date().toISOString(),
          isHost: room.hostId === socket.userId,
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', async () => {
      console.log(`[Socket] Disconnected: ${socket.userId} (${socket.id})`);

      if (!socket.userId) return;

      const roomCodes: string[] = [];
      try {
        const rooms = (socket as any).adapter?.rooms;
        if (rooms) {
          for (const [code, members] of rooms.entries()) {
            if (code !== socket.id && members.has(socket.id)) {
              roomCodes.push(code);
            }
          }
        }
      } catch {
        // Fallback: try to get rooms from io
      }

      for (const roomCode of roomCodes) {
        const room = await getRoom(roomCode);
        if (!room) continue;

        if (room.hostId === socket.userId) {
          await markReconnecting(roomCode, socket.userId);

          const timer = setTimeout(async () => {
            const currentRoom = await getRoom(roomCode);
            if (!currentRoom) return;

            const member = currentRoom.members[socket.userId!];
            if (member && member.status === 'reconnecting') {
              const newHostId = await transferHost(roomCode);
              if (newHostId) {
                io.to(roomCode).emit('party:host-changed', { hostId: newHostId });
              }
            }
            hostDisconnectTimers.delete(roomCode);
          }, GRACE_PERIOD_MS);

          hostDisconnectTimers.set(roomCode, timer);
        } else {
          await markReconnecting(roomCode, socket.userId);
        }

        const updatedRoom = await getRoom(roomCode);
        io.to(roomCode).emit('room:state', updatedRoom);
        io.to(roomCode).emit('user:left', { userId: socket.userId });
      }
    });

    socket.on('user:sync-report', async (data: { roomCode: string; position: number }) => {
      try {
        if (!socket.userId) return;

        const room = await getRoom(data.roomCode);
        if (!room || room.hostId === socket.userId) return;

        const drift = calculateDrift(room.position, data.position, room.updatedAt, room.playbackRate);
        const action = getDriftAction(drift);

        if (action === 'nudge') {
          socket.emit('playback:seek', {
            position: room.position + (Date.now() - room.updatedAt) / 1000 * room.playbackRate,
            serverTime: Date.now(),
          });
        } else if (action === 'hard_sync') {
          socket.emit('playback:seek', {
            position: room.position,
            serverTime: Date.now(),
            hardSync: true,
          });
        }
      } catch (err) {
        // Silent fail for sync reports
      }
    });
  });

  setInterval(async () => {
    const adapterRooms = (io.sockets as any).adapter?.rooms;
    if (!adapterRooms) return;
    const roomCodes: string[] = [];
    for (const [name, members] of adapterRooms.entries()) {
      if (members.size > 0) {
        roomCodes.push(name);
      }
    }

    for (const roomCode of roomCodes) {
      const room = await getRoom(roomCode);
      if (room) {
        io.to(roomCode).emit('room:state', room);
      }
    }
  }, 4000);
}
