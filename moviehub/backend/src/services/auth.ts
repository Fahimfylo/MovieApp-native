import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/User';
import { env } from '../config/env';
import { JwtPayload } from '../types';
import { generateVerificationCode } from '../utils/helpers';
import { sendVerificationEmail, sendPasswordResetEmail } from './email';

const BCRYPT_COST = 12;

function parseExpiryToMs(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 30 * 24 * 60 * 60 * 1000;
  const val = parseInt(match[1], 10);
  switch (match[2]) {
    case 's': return val * 1000;
    case 'm': return val * 60 * 1000;
    case 'h': return val * 60 * 60 * 1000;
    case 'd': return val * 24 * 60 * 60 * 1000;
    default: return 30 * 24 * 60 * 60 * 1000;
  }
}

function signAccessToken(userId: string, role: string): string {
  return jwt.sign({ userId, role } as JwtPayload, env.JWT_ACCESS_SECRET, {
    expiresIn: parseExpiryToMs(env.JWT_ACCESS_EXPIRES),
  });
}

function signRefreshToken(userId: string, role: string): string {
  return jwt.sign({ userId, role, type: 'refresh' } as JwtPayload & { type: string }, env.JWT_REFRESH_SECRET, {
    expiresIn: parseExpiryToMs(env.JWT_REFRESH_EXPIRES),
  });
}

async function hashToken(token: string): Promise<string> {
  return bcrypt.hash(token, BCRYPT_COST);
}

export async function register(name: string, email: string, password: string) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new Error('Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const verificationCode = generateVerificationCode();
  const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000);

  const user = await User.create({
    name,
    email,
    passwordHash,
    verificationCode,
    verificationCodeExpires,
  });

  sendVerificationEmail(email, verificationCode).catch((err) => {
    console.error('Failed to send verification email:', err);
  });

  return {
    user: { id: user._id, name: user.name, email: user.email },
  };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new Error('Invalid email or password');
  }

  const accessToken = signAccessToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString(), user.role);
  const refreshTokenHash = await hashToken(refreshToken);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
    },
  };
}

export async function refresh(refreshToken: string) {
  let decoded: JwtPayload & { type?: string };
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload & { type: string };
  } catch {
    throw new Error('Invalid refresh token');
  }

  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }

  const user = await User.findById(decoded.userId).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash) {
    throw new Error('User not found or already logged out');
  }

  const validRefresh = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!validRefresh) {
    await User.findByIdAndUpdate(decoded.userId, { refreshTokenHash: null });
    throw new Error('Refresh token reuse detected — session revoked');
  }

  const newAccessToken = signAccessToken(user._id.toString(), user.role);
  const newRefreshToken = signRefreshToken(user._id.toString(), user.role);
  const newRefreshTokenHash = await hashToken(newRefreshToken);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash: newRefreshTokenHash });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logout(userId: string) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
}

export async function verifyEmail(email: string, code: string) {
  const user = await User.findOne({ email }).select('+verificationCode +verificationCodeExpires');
  if (!user) {
    throw new Error('User not found');
  }

  if (user.emailVerified) {
    throw new Error('Email already verified');
  }

  if (
    !user.verificationCode ||
    !user.verificationCodeExpires ||
    user.verificationCodeExpires < new Date()
  ) {
    throw new Error('Verification code expired');
  }

  if (user.verificationCode !== code) {
    throw new Error('Invalid verification code');
  }

  await User.findByIdAndUpdate(user._id, {
    emailVerified: true,
    verificationCode: null,
    verificationCodeExpires: null,
  });

  return true;
}

export async function resendVerification(email: string) {
  const user = await User.findOne({ email }).select('+verificationCode +verificationCodeExpires');
  if (!user) {
    throw new Error('User not found');
  }

  if (user.emailVerified) {
    throw new Error('Email already verified');
  }

  if (
    user.verificationCodeExpires &&
    user.verificationCodeExpires > new Date(Date.now() - 60 * 1000)
  ) {
    throw new Error('Please wait before requesting a new code');
  }

  const code = generateVerificationCode();
  const expires = new Date(Date.now() + 15 * 60 * 1000);

  await User.findByIdAndUpdate(user._id, {
    verificationCode: code,
    verificationCodeExpires: expires,
  });

  sendVerificationEmail(email, code).catch((err) => {
    console.error('Failed to send verification email:', err);
  });

  return { message: 'Verification code sent' };
}

export async function forgotPassword(email: string) {
  const user = await User.findOne({ email });
  if (!user) {
    return { message: 'If that email exists, a reset link has been sent' };
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 30 * 60 * 1000);

  await User.findByIdAndUpdate(user._id, {
    resetPasswordToken: token,
    resetPasswordExpires: expires,
  });

  sendPasswordResetEmail(email, token).catch((err) => {
    console.error('Failed to send password reset email:', err);
  });

  return { message: 'If that email exists, a reset link has been sent' };
}

export async function resetPassword(token: string, newPassword: string) {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new Error('Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);

  await User.findByIdAndUpdate(user._id, {
    passwordHash,
    resetPasswordToken: null,
    resetPasswordExpires: null,
    refreshTokenHash: null,
  });

  return true;
}

export async function getMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    emailVerified: user.emailVerified,
    preferences: user.preferences,
    createdAt: user.createdAt,
  };
}
