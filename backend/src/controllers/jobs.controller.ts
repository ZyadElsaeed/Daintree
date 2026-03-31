import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as jobsService from '../services/jobs.service';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, search, category, location, jobType } = req.query;
    const result = await jobsService.list({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      category: category as string,
      location: location as string,
      jobType: jobType as string,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await jobsService.getById(req.params.id as string);
    res.json(job);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await jobsService.create(req.user!.id, req.body);
    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await jobsService.update(req.params.id as string, req.user!.id, req.body);
    res.json(job);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await jobsService.remove(req.params.id as string, req.user!.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const apply = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const application = await jobsService.apply(req.params.id as string, req.user!.id, req.body);
    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

export const getApplications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await jobsService.getApplications(req.params.id as string, req.user!.id, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const updateApplication = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const result = await jobsService.updateApplication(
      req.params.id as string,
      req.params.appId as string,
      req.user!.id,
      status,
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
};
