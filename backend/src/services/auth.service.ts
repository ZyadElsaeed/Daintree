import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { supabase } from '../config/supabase';
import { env } from '../config/env';
import { AppError } from '../middleware/error.middleware';

const SALT_ROUNDS = 10;
const JWT_EXPIRY = '7d';
const OTP_EXPIRY_MINUTES = 10;
const RESET_TOKEN_EXPIRY_HOURS = 1;

function generateToken(payload: { id: string; role: string; email: string }): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export async function register(
  email: string,
  password: string,
  name: string,
  role: string,
  phone?: string,
) {
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const { data: user, error } = await supabase
    .from('users')
    .insert({ email, password_hash: passwordHash, name, role, phone })
    .select('id, email, name, role, phone, created_at')
    .single();

  if (error) throw new AppError(error.message, 400);

  const token = generateToken({ id: user.id, role: user.role, email: user.email });

  return { user, token };
}

export async function login(email: string, password: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, name, role, phone, password_hash, is_verified, avatar_url')
    .eq('email', email)
    .single();

  if (error || !user) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken({ id: user.id, role: user.role, email: user.email });

  const { password_hash: _, ...safeUser } = user;
  return { user: safeUser, token };
}

export async function sendOtp(email: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (error || !user) {
    throw new AppError('User not found', 404);
  }

  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000).toISOString();

  const { error: updateError } = await supabase
    .from('users')
    .update({ otp, otp_expires_at: otpExpiresAt })
    .eq('id', user.id);

  if (updateError) throw new AppError(updateError.message, 500);

  // In production, send OTP via SMS/email provider here
  return { message: 'OTP sent successfully', ...(env.NODE_ENV === 'development' && { otp }) };
}

export async function verifyOtp(email: string, otp: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id, otp, otp_expires_at')
    .eq('email', email)
    .single();

  if (error || !user) {
    throw new AppError('User not found', 404);
  }

  if (!user.otp || user.otp !== otp) {
    throw new AppError('Invalid OTP', 400);
  }

  if (new Date(user.otp_expires_at) < new Date()) {
    throw new AppError('OTP has expired', 400);
  }

  const { error: updateError } = await supabase
    .from('users')
    .update({ is_verified: true, otp: null, otp_expires_at: null })
    .eq('id', user.id);

  if (updateError) throw new AppError(updateError.message, 500);

  return { message: 'Account verified successfully' };
}

export async function forgotPassword(email: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (error || !user) {
    throw new AppError('User not found', 404);
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000).toISOString();

  const { error: updateError } = await supabase
    .from('users')
    .update({ reset_token: resetToken, reset_token_expires_at: expiresAt })
    .eq('id', user.id);

  if (updateError) throw new AppError(updateError.message, 500);

  // In production, send reset link via email here
  return {
    message: 'Password reset link sent',
    ...(env.NODE_ENV === 'development' && { resetToken }),
  };
}

export async function resetPassword(token: string, newPassword: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id, reset_token_expires_at')
    .eq('reset_token', token)
    .single();

  if (error || !user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  if (new Date(user.reset_token_expires_at) < new Date()) {
    throw new AppError('Reset token has expired', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: passwordHash, reset_token: null, reset_token_expires_at: null })
    .eq('id', user.id);

  if (updateError) throw new AppError(updateError.message, 500);

  return { message: 'Password reset successfully' };
}

export async function refreshToken(token: string) {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; role: string; email: string };
    const newToken = generateToken({ id: decoded.id, role: decoded.role, email: decoded.email });
    return { token: newToken };
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
}

export async function getCurrentUser(userId: string) {
  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, name, role, phone, avatar_url, is_verified, created_at, updated_at')
    .eq('id', userId)
    .single();

  if (error || !user) {
    throw new AppError('User not found', 404);
  }

  return user;
}
