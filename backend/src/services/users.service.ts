import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, name, role, phone, avatar_url, is_verified, created_at, updated_at')
    .eq('id', userId)
    .single();

  if (error || !data) throw new AppError('User not found', 404);
  return data;
}

export async function updateProfile(
  userId: string,
  updates: { name?: string; phone?: string },
) {
  const { data, error } = await supabase
    .from('users')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('id, email, name, role, phone, avatar_url, is_verified, created_at, updated_at')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function uploadAvatar(userId: string, file: Express.Multer.File) {
  const ext = file.originalname.split('.').pop() || 'png';
  const filePath = `avatars/${userId}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('uploads')
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  if (uploadError) throw new AppError(uploadError.message, 500);

  const { data: urlData } = supabase.storage.from('uploads').getPublicUrl(filePath);

  const { data, error } = await supabase
    .from('users')
    .update({ avatar_url: urlData.publicUrl, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('id, email, name, role, phone, avatar_url, is_verified, created_at, updated_at')
    .single();

  if (error) throw new AppError(error.message, 500);
  return data;
}

export async function deleteAccount(userId: string) {
  const { error } = await supabase.from('users').delete().eq('id', userId);

  if (error) throw new AppError(error.message, 500);
  return { message: 'Account deleted successfully' };
}
