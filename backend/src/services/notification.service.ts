import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

export async function create(
  userId: string,
  notification: { title: string; message: string; type: string; data?: Record<string, unknown> },
) {
  const { data, error } = await supabase
    .from('notifications')
    .insert({ user_id: userId, ...notification })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 500);
  return data;
}

export async function list(userId: string, page = 1, limit = 20) {
  const offset = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function markRead(notificationId: string, userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error || !data) throw new AppError('Notification not found', 404);
  return data;
}

export async function markAllRead(userId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) throw new AppError(error.message, 500);
  return { message: 'All notifications marked as read' };
}
