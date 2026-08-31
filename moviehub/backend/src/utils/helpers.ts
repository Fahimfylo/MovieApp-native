const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ROOM_CODE_LENGTH = 8;

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function parseExpiry(expiry: string): Date {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const [, amount, unit] = match;
  const ms = parseInt(amount, 10);
  switch (unit) {
    case 's': return new Date(Date.now() + ms * 1000);
    case 'm': return new Date(Date.now() + ms * 60 * 1000);
    case 'h': return new Date(Date.now() + ms * 60 * 60 * 1000);
    case 'd': return new Date(Date.now() + ms * 24 * 60 * 60 * 1000);
    default: return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
}

export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
}

export function stringSimilarity(a: string, b: string): number {
  const normA = normalizeString(a);
  const normB = normalizeString(b);
  if (normA === normB) return 1;
  if (normA.length === 0 || normB.length === 0) return 0;

  const longer = normA.length > normB.length ? normA : normB;
  const shorter = normA.length > normB.length ? normB : normA;

  const longerLength = longer.length;
  if (longerLength === 0) return 1;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longerLength - editDistance) / longerLength;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b.charAt(i - 1) === a.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
}

export function calculateDrift(
  serverPosition: number,
  clientPosition: number,
  serverTime: number,
  playbackRate: number
): number {
  const elapsed = (Date.now() - serverTime) / 1000;
  const expectedPosition = serverPosition + elapsed * playbackRate;
  return Math.abs(expectedPosition - clientPosition);
}

export function getDriftAction(drift: number): 'ignore' | 'nudge' | 'hard_sync' {
  if (drift < 1.5) return 'ignore';
  if (drift < 8) return 'nudge';
  return 'hard_sync';
}
