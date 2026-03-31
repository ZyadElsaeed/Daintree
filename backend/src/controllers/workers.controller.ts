import { Request, Response, NextFunction } from 'express';
import * as workersService from '../services/workers.service';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, search, skills, location, availability } = req.query;
    const result = await workersService.list({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      skills: skills ? (skills as string).split(',') : undefined,
      location: location as string,
      availability: availability as string,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const worker = await workersService.getById(req.params.id as string);
    res.json(worker);
  } catch (error) {
    next(error);
  }
};
