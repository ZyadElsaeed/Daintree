import { supabase } from '../config/supabase';
import { AppError } from '../middleware/error.middleware';
import * as notificationService from './notification.service';

interface JobFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  location?: string;
  jobType?: string;
}

export async function list(filters: JobFilters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('jobs')
    .select('*, users!manufacturer_id(name, email)', { count: 'exact' })
    .eq('is_active', true);

  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }
  if (filters.category) {
    query = query.eq('category', filters.category);
  }
  if (filters.location) {
    query = query.ilike('location', `%${filters.location}%`);
  }
  if (filters.jobType) {
    query = query.eq('job_type', filters.jobType);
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
    .from('jobs')
    .select('*, users!manufacturer_id(name, email, avatar_url)')
    .eq('id', id)
    .single();

  if (error || !data) throw new AppError('Job not found', 404);
  return data;
}

export async function create(
  manufacturerId: string,
  job: {
    title: string;
    description: string;
    category: string;
    location: string;
    salary_min?: number;
    salary_max?: number;
    job_type: string;
    requirements?: string[];
  },
) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({ manufacturer_id: manufacturerId, ...job })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function update(
  jobId: string,
  manufacturerId: string,
  updates: {
    title?: string;
    description?: string;
    category?: string;
    location?: string;
    salary_min?: number;
    salary_max?: number;
    job_type?: string;
    requirements?: string[];
    is_active?: boolean;
  },
) {
  const { data: existing } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('manufacturer_id', manufacturerId)
    .single();

  if (!existing) throw new AppError('Job not found or unauthorized', 404);

  const { data, error } = await supabase
    .from('jobs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', jobId)
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);
  return data;
}

export async function remove(jobId: string, manufacturerId: string) {
  const { data: existing } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('manufacturer_id', manufacturerId)
    .single();

  if (!existing) throw new AppError('Job not found or unauthorized', 404);

  const { error } = await supabase
    .from('jobs')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', jobId);

  if (error) throw new AppError(error.message, 500);
  return { message: 'Job deleted successfully' };
}

export async function apply(
  jobId: string,
  workerId: string,
  data: { cover_letter?: string; resume_url?: string },
) {
  const { data: job } = await supabase
    .from('jobs')
    .select('id, manufacturer_id, title, is_active')
    .eq('id', jobId)
    .single();

  if (!job) throw new AppError('Job not found', 404);
  if (!job.is_active) throw new AppError('This job is no longer accepting applications', 400);

  const { data: existing } = await supabase
    .from('job_applications')
    .select('id')
    .eq('job_id', jobId)
    .eq('worker_id', workerId)
    .single();

  if (existing) throw new AppError('You have already applied to this job', 409);

  const { data: application, error } = await supabase
    .from('job_applications')
    .insert({
      job_id: jobId,
      worker_id: workerId,
      cover_letter: data.cover_letter,
      resume_url: data.resume_url,
      status: 'pending',
    })
    .select('*')
    .single();

  if (error) throw new AppError(error.message, 400);

  await notificationService.create(job.manufacturer_id, {
    title: 'New Application',
    message: `New application received for "${job.title}"`,
    type: 'job_application',
  });

  return application;
}

export async function getApplications(
  jobId: string,
  manufacturerId: string,
  page = 1,
  limit = 10,
) {
  const offset = (page - 1) * limit;

  const { data: job } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('manufacturer_id', manufacturerId)
    .single();

  if (!job) throw new AppError('Job not found or unauthorized', 404);

  const { data, error, count } = await supabase
    .from('job_applications')
    .select('*, users!worker_id(name, email, avatar_url)', { count: 'exact' })
    .eq('job_id', jobId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new AppError(error.message, 500);

  return {
    data,
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  };
}

export async function updateApplication(
  jobId: string,
  applicationId: string,
  manufacturerId: string,
  status: string,
) {
  const validStatuses = ['reviewed', 'accepted', 'rejected'];
  if (!validStatuses.includes(status)) {
    throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  const { data: job } = await supabase
    .from('jobs')
    .select('id, title')
    .eq('id', jobId)
    .eq('manufacturer_id', manufacturerId)
    .single();

  if (!job) throw new AppError('Job not found or unauthorized', 404);

  const { data: application, error } = await supabase
    .from('job_applications')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', applicationId)
    .eq('job_id', jobId)
    .select('*')
    .single();

  if (error || !application) throw new AppError('Application not found', 404);

  await notificationService.create(application.worker_id, {
    title: 'Application Update',
    message: `Your application for "${job.title}" has been ${status}`,
    type: 'job_application',
  });

  return application;
}
