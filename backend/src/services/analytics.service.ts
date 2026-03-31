import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';

export async function getSupplierStats(supplierId: string) {
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('id, total, status, created_at')
    .eq('supplier_id', supplierId);

  if (ordersError) throw new AppError(ordersError.message, 500);

  const totalOrders = orders?.length || 0;
  const completedOrders = orders?.filter((o) => o.status === 'delivered') || [];
  const totalSales = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingOrders = orders?.filter((o) => o.status === 'pending').length || 0;

  const { count: productCount } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('supplier_id', supplierId)
    .eq('is_active', true);

  const { data: topProducts } = await supabase
    .from('products')
    .select('id, name, rating, total_reviews, price')
    .eq('supplier_id', supplierId)
    .eq('is_active', true)
    .order('total_reviews', { ascending: false })
    .limit(5);

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const recentOrders = orders?.filter((o) => o.created_at >= thirtyDaysAgo) || [];
  const monthlySales = recentOrders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  return {
    totalOrders,
    completedOrders: completedOrders.length,
    pendingOrders,
    totalSales: Math.round(totalSales * 100) / 100,
    monthlySales: Math.round(monthlySales * 100) / 100,
    totalProducts: productCount || 0,
    topProducts: topProducts || [],
  };
}

export async function getManufacturerStats(manufacturerId: string) {
  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select('id, is_active, created_at')
    .eq('manufacturer_id', manufacturerId);

  if (jobsError) throw new AppError(jobsError.message, 500);

  const totalJobs = jobs?.length || 0;
  const activeJobs = jobs?.filter((j) => j.is_active).length || 0;

  const jobIds = jobs?.map((j) => j.id) || [];

  let totalApplications = 0;
  let pendingApplications = 0;
  let acceptedApplications = 0;

  if (jobIds.length > 0) {
    const { data: applications } = await supabase
      .from('job_applications')
      .select('id, status')
      .in('job_id', jobIds);

    totalApplications = applications?.length || 0;
    pendingApplications = applications?.filter((a) => a.status === 'pending').length || 0;
    acceptedApplications = applications?.filter((a) => a.status === 'accepted').length || 0;
  }

  return {
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    acceptedApplications,
  };
}

export async function getMarketPrices(category?: string) {
  let query = supabase
    .from('products')
    .select('category, price')
    .eq('is_active', true);

  if (category) {
    query = query.eq('category', category);
  }

  const { data: products, error } = await query;

  if (error) throw new AppError(error.message, 500);

  const categoryMap = new Map<string, number[]>();
  for (const product of products || []) {
    const prices = categoryMap.get(product.category) || [];
    prices.push(product.price);
    categoryMap.set(product.category, prices);
  }

  const marketPrices = Array.from(categoryMap.entries()).map(([cat, prices]) => {
    const sorted = prices.sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    return {
      category: cat,
      avgPrice: Math.round((sum / sorted.length) * 100) / 100,
      minPrice: sorted[0],
      maxPrice: sorted[sorted.length - 1],
      medianPrice: sorted[Math.floor(sorted.length / 2)],
      productCount: sorted.length,
    };
  });

  return marketPrices;
}
