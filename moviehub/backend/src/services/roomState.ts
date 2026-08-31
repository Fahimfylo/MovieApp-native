import { RoomState, RoomMember } from '../types';
import { getRedis } from '../config/redis';

const ROOM_PREFIX = 'room:';
const DEFAULT_GRACE_PERIOD_MS = 30000;

const inMemoryRooms = new Map<string, RoomState>();

function getStore() {
  return getRedis();
}

async function saveRoom(room: RoomState): Promise<void> {
  const redis = getStore();
  const key = `${ROOM_PREFIX}${room.roomCode}`;
  if (redis) {
    await redis.setex(key, 3600, JSON.stringify(room));
  } else {
    inMemoryRooms.set(room.roomCode, room);
  }
}

export async function getRoom(roomCode: string): Promise<RoomState | null> {
  const redis = getStore();
  const key = `${ROOM_PREFIX}${roomCode}`;
  if (redis) {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }
  return inMemoryRooms.get(roomCode) || null;
}

export async function createRoom(
  roomCode: string,
  hostId: string,
  movieId: string
): Promise<RoomState> {
  const room: RoomState = {
    roomCode,
    hostId,
    movieId,
    isPlaying: false,
    position: 0,
    playbackRate: 1,
    updatedAt: Date.now(),
    members: {},
  };
  await saveRoom(room);
  return room;
}

export async function addMember(
  roomCode: string,
  userId: string,
  socketId: string
): Promise<RoomState | null> {
  const room = await getRoom(roomCode);
  if (!room) return null;

  room.members[userId] = {
    socketId,
    status: 'connected',
    isHost: userId === room.hostId,
    userId,
  };
  room.updatedAt = Date.now();
  await saveRoom(room);
  return room;
}

export async function removeMember(
  roomCode: string,
  userId: string
): Promise<{ room: RoomState | null; wasHost: boolean }> {
  const room = await getRoom(roomCode);
  if (!room) return { room: null, wasHost: false };

  const wasHost = room.hostId === userId;
  delete room.members[userId];
  room.updatedAt = Date.now();
  await saveRoom(room);
  return { room, wasHost };
}

export async function updatePlayback(
  roomCode: string,
  data: { isPlaying?: boolean; position?: number; playbackRate?: number }
): Promise<RoomState | null> {
  const room = await getRoom(roomCode);
  if (!room) return null;

  if (data.isPlaying !== undefined) room.isPlaying = data.isPlaying;
  if (data.position !== undefined) room.position = data.position;
  if (data.playbackRate !== undefined) room.playbackRate = data.playbackRate;
  room.updatedAt = Date.now();
  await saveRoom(room);
  return room;
}

export async function deleteRoom(roomCode: string): Promise<void> {
  const redis = getStore();
  const key = `${ROOM_PREFIX}${roomCode}`;
  if (redis) {
    await redis.del(key);
  } else {
    inMemoryRooms.delete(roomCode);
  }
}

export async function markReconnecting(roomCode: string, userId: string): Promise<void> {
  const room = await getRoom(roomCode);
  if (!room || !room.members[userId]) return;
  room.members[userId].status = 'reconnecting';
  await saveRoom(room);
}

export async function markConnected(roomCode: string, userId: string): Promise<void> {
  const room = await getRoom(roomCode);
  if (!room || !room.members[userId]) return;
  room.members[userId].status = 'connected';
  await saveRoom(room);
}

export async function transferHost(
  roomCode: string
): Promise<string | null> {
  const room = await getRoom(roomCode);
  if (!room) return null;

  const memberIds = Object.keys(room.members);
  if (memberIds.length === 0) return null;

  const newHostId = memberIds[0];
  room.hostId = newHostId;
  room.members[newHostId].isHost = true;
  room.updatedAt = Date.now();
  await saveRoom(room);
  return newHostId;
}

export async function getConnectedMembers(roomCode: string): Promise<string[]> {
  const room = await getRoom(roomCode);
  if (!room) return [];
  return Object.entries(room.members)
    .filter(([_, m]) => m.status === 'connected')
    .map(([id]) => id);
}
