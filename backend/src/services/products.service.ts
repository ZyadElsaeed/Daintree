import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  supplierId?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export async function list(filters: ProductFilters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('products')
    .select('*, users!supplier_id(name, email)', { count: 'exact' })
    .eq('is_active', true);

  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }
  if (filters.category) {
    query = query.eq('category', filters.category);
  }
  if (filters.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice);
  }
  if (filters.minRating !== undefined) {
    query = query.gte('rating', filters.minRating);
  }
  if (filters.supplierId) {
    query = query.eq('supplier_id', filters.supplierId);
  }

  const sortColumn = filters.sortBy || 'created_at';
  const ascending = filters.order === 'asc';

  const { data, error, count } = await query
    .order(sortColumn, { ascending })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function getById(id: string) {
  const { data, error } = await supabase
    .from('products')
    .select('*, users!supplier_id(id, name, email, avatar_url)')
    .eq('id', id)
    .single();

  if (error || !data) throw new AppError('Product not found', 404);
  return data;
}

export async function create(
  supplierId: string,
  product: {
    name: string;
    description: string;
    category: string;
    price: number;
    unit: string;
    min_order_quantity?: number;
    stock?: number;
    images?: string[];
  },
) {
  const { data, error } = await supabase
    .from('products')
    .insert({ supplier_id: supplierId, ...product })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function update(
  productId: string,
  supplierId: string,
  updates: {
    name?: string;
    description?: string;
    category?: string;
    price?: number;
    unit?: string;
    min_order_quantity?: number;
    stock?: number;
    images?: string[];
    is_active?: boolean;
  },
) {
  const { data: existing } = await supabase
    .from('products')
    .select('id')
    .eq('id', productId)
    .eq('supplier_id', supplierId)
    .single();

  if (!existing) throw new AppError('Product not found or unauthorized', 404);

  const { data, error } = await supabase
    .from('products')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', productId)
    .eq('supplier_id', supplierId)
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function remove(productId: string, supplierId: string) {
  const { data: existing } = await supabase
    .from('products')
    .select('id')
    .eq('id', productId)
    .eq('supplier_id', supplierId)
    .single();

  if (!existing) throw new AppError('Product not found or unauthorized', 404);

  const { error } = await supabase
    .from('products')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', productId)
    .eq('supplier_id', supplierId);

  if (error) throw new AppError(error.message, 500);
  return { message: 'Product deleted successfully' };
}

export async function addReview(
  productId: string,
  userId: string,
  rating: number,
  comment?: string,
) {
  const { data: product } = await supabase
    .from('products')
    .select('id, rating, total_reviews')
    .eq('id', productId)
    .single();

  if (!product) throw new AppError('Product not found', 404);

  const { data: existingReview } = await supabase
    .from('product_reviews')
    .select('id')
    .eq('product_id', productId)
    .eq('user_id', userId)
    .single();

  if (existingReview) throw new AppError('You have already reviewed this product', 409);

  const { data: review, error } = await supabase
    .from('product_reviews')
    .insert({ product_id: productId, user_id: userId, rating, comment })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);

  const newTotal = product.total_reviews + 1;
  const newRating = ((product.rating * product.total_reviews) + rating) / newTotal;

  await supabase
    .from('products')
    .update({ rating: Math.round(newRating * 100) / 100, total_reviews: newTotal })
    .eq('id', productId);

  return review;
}
