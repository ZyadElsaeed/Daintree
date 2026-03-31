import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

interface WorkerFilters {
  page?: number;
  limit?: number;
  search?: string;
  skills?: string[];
  location?: string;
  availability?: string;
}

export async function list(filters: WorkerFilters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('worker_profiles')
    .select('*, users!inner(name, email, avatar_url)', { count: 'exact' });

  if (filters.search) {
    query = query.ilike('bio', `%${filters.search}%`);
  }
  if (filters.location) {
    query = query.ilike('location', `%${filters.location}%`);
  }
  if (filters.availability) {
    query = query.eq('availability', filters.availability);
  }
  if (filters.skills?.length) {
    query = query.overlaps('skills', filters.skills);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function getById(id: string) {
  const { data, error } = await supabase
    .from('worker_profiles')
    .select('*, users!inner(name, email, avatar_url, phone)')
    .eq('id', id)
    .single();

  if (error || !data) throw new AppError('Worker not found', 404);
  return data;
}
