import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';
import * as notificationService from './notification.service';

const COMMISSION_RATE = 0.03;

interface OrderItem {
  product_id: string;
  quantity: number;
}

export async function create(
  buyerId: string,
  data: {
    items: OrderItem[];
    shipping_address: Record<string, string>;
    notes?: string;
  },
) {
  if (!data.items?.length) throw new AppError('Order must contain at least one item', 400);

  const productIds = data.items.map((i) => i.product_id);
  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('id, price, supplier_id, name, stock')
    .in('id', productIds);

  if (prodError || !products?.length) throw new AppError('Products not found', 404);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const supplierIds = new Set(products.map((p) => p.supplier_id));

  if (supplierIds.size > 1) {
    throw new AppError('All items in an order must belong to the same supplier', 400);
  }

  const supplierId = products[0].supplier_id;
  let subtotal = 0;

  const orderItems = data.items.map((item) => {
    const product = productMap.get(item.product_id);
    if (!product) throw new AppError(`Product ${item.product_id} not found`, 404);
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }

    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    return {
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: product.price,
      total_price: itemTotal,
    };
  });

  const commission = Math.round(subtotal * COMMISSION_RATE * 100) / 100;
  const total = subtotal + commission;

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      buyer_id: buyerId,
      supplier_id: supplierId,
      items: orderItems,
      subtotal,
      commission,
      total,
      status: 'pending',
      shipping_address: data.shipping_address,
      notes: data.notes,
    })
    .select('*')
    .single();

  if (orderError) throw new AppError(orderError.message, 400);

  for (const item of data.items) {
    const product = productMap.get(item.product_id)!;
    await supabase
      .from('products')
      .update({ stock: product.stock - item.quantity })
      .eq('id', item.product_id);
  }

  await notificationService.create(supplierId, {
    title: 'New Order',
    message: `You have a new order #${order.id.slice(0, 8)} worth $${total.toFixed(2)}`,
    type: 'order',
  });

  return order;
}

export async function list(
  userId: string,
  role: string,
  filters: { page?: number; limit?: number; status?: string },
) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('orders')
    .select('*, buyer:users!buyer_id(name, email), supplier:users!supplier_id(name, email)', {
      count: 'exact',
    });

  if (role === 'supplier') {
    query = query.eq('supplier_id', userId);
  } else {
    query = query.eq('buyer_id', userId);
  }

  if (filters.status) {
    query = query.eq('status', filters.status);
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

export async function getById(orderId: string, userId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, buyer:users!buyer_id(name, email, phone), supplier:users!supplier_id(name, email, phone)')
    .eq('id', orderId)
    .single();

  if (error || !data) throw new AppError('Order not found', 404);

  if (data.buyer_id !== userId && data.supplier_id !== userId) {
    throw new AppError('Unauthorized to view this order', 403);
  }

  return data;
}

export async function updateStatus(orderId: string, userId: string, status: string) {
  const validStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  const { data: order } = await supabase
    .from('orders')
    .select('id, buyer_id, supplier_id, status')
    .eq('id', orderId)
    .single();

  if (!order) throw new AppError('Order not found', 404);

  if (order.supplier_id !== userId && order.buyer_id !== userId) {
    throw new AppError('Unauthorized to update this order', 403);
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);

  const notifyUserId = order.supplier_id === userId ? order.buyer_id : order.supplier_id;
  await notificationService.create(notifyUserId, {
    title: 'Order Updated',
    message: `Order #${orderId.slice(0, 8)} status changed to ${status}`,
    type: 'order',
  });

  return data;
}

export async function cancel(orderId: string, userId: string) {
  const { data: order } = await supabase
    .from('orders')
    .select('id, buyer_id, supplier_id, status, items')
    .eq('id', orderId)
    .single();

  if (!order) throw new AppError('Order not found', 404);

  if (order.buyer_id !== userId && order.supplier_id !== userId) {
    throw new AppError('Unauthorized to cancel this order', 403);
  }

  if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
    throw new AppError(`Cannot cancel an order with status: ${order.status}`, 400);
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 500);

  if (Array.isArray(order.items)) {
    for (const item of order.items as Array<{ product_id: string; quantity: number }>) {
      await supabase.rpc('increment_stock', {
        p_product_id: item.product_id,
        p_quantity: item.quantity,
      });
    }
  }

  return data;
}
