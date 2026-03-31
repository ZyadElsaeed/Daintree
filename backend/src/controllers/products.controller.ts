import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as productsService from '../services/products.service';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, search, category, minPrice, maxPrice, minRating, supplierId, sortBy, order } = req.query;
    const result = await productsService.list({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      category: category as string,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      minRating: minRating ? parseFloat(minRating as string) : undefined,
      supplierId: supplierId as string,
      sortBy: sortBy as string,
      order: order as 'asc' | 'desc',
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productsService.getById(req.params.id as string);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await productsService.create(req.user!.id, req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await productsService.update(req.params.id as string, req.user!.id, req.body);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await productsService.remove(req.params.id as string, req.user!.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const addReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { rating, comment } = req.body;
    const review = await productsService.addReview(req.params.id as string, req.user!.id, rating, comment);
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};
