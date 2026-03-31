import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as analyticsService from '../services/analytics.service';

export const getSupplierStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getSupplierStats(req.user!.id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

export const getManufacturerStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getManufacturerStats(req.user!.id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

export const getMarketPrices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category } = req.query;
    const prices = await analyticsService.getMarketPrices(category as string);
    res.json(prices);
  } catch (error) {
    next(error);
  }
};
