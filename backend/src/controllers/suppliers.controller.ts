import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as suppliersService from '../services/suppliers.service';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, search, city, country, verified } = req.query;
    const result = await suppliersService.list({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      city: city as string,
      country: country as string,
      verified: verified !== undefined ? verified === 'true' : undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const supplier = await suppliersService.getById(req.params.id as string);
    res.json(supplier);
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await suppliersService.getProducts(req.params.id as string, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await suppliersService.getReviews(req.params.id as string, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const createProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await suppliersService.createProfile(req.user!.id, req.body);
    res.status(201).json(profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await suppliersService.updateProfile(req.user!.id, req.body);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};
