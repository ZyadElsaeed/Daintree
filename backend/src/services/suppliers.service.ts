import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

interface SupplierFilters {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  country?: string;
  verified?: boolean;
}

export async function list(filters: SupplierFilters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('supplier_profiles')
    .select('*, users!inner(name, email, avatar_url)', { count: 'exact' });

  if (filters.search) {
    query = query.ilike('company_name', `%${filters.search}%`);
  }
  if (filters.city) {
    query = query.eq('city', filters.city);
  }
  if (filters.country) {
    query = query.eq('country', filters.country);
  }
  if (filters.verified !== undefined) {
    query = query.eq('verified', filters.verified);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit),
    },
  };
}

export async function getById(id: string) {
  const { data, error } = await supabase
    .from('supplier_profiles')
    .select('*, users!inner(name, email, avatar_url, phone)')
    .eq('id', id)
    .single();

  if (error || !data) throw new AppError('Supplier not found', 404);
  return data;
}

export async function getProducts(supplierId: string, page = 1, limit = 10) {
  const offset = (page - 1) * limit;

  const { data: profile } = await supabase
    .from('supplier_profiles')
    .select('user_id')
    .eq('id', supplierId)
    .single();

  if (!profile) throw new AppError('Supplier not found', 404);

  const { data, error, count } = await supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('supplier_id', profile.user_id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function getReviews(supplierId: string, page = 1, limit = 10) {
  const offset = (page - 1) * limit;

  const { data: profile } = await supabase
    .from('supplier_profiles')
    .select('user_id')
    .eq('id', supplierId)
    .single();

  if (!profile) throw new AppError('Supplier not found', 404);

  const { data, error, count } = await supabase
    .from('supplier_reviews')
    .select('*, users!inner(name, avatar_url)', { count: 'exact' })
    .eq('supplier_id', profile.user_id)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function createProfile(
  userId: string,
  profile: {
    company_name: string;
    description?: string;
    logo_url?: string;
    address?: string;
    city?: string;
    country?: string;
  },
) {
  const { data: existing } = await supabase
    .from('supplier_profiles')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (existing) throw new AppError('Supplier profile already exists', 409);

  const { data, error } = await supabase
    .from('supplier_profiles')
    .insert({ user_id: userId, ...profile })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function updateProfile(
  userId: string,
  updates: {
    company_name?: string;
    description?: string;
    logo_url?: string;
    address?: string;
    city?: string;
    country?: string;
  },
) {
  const { data, error } = await supabase
    .from('supplier_profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}
