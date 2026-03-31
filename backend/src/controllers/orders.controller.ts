import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as ordersService from '../services/orders.service';

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await ordersService.create(req.user!.id, req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

export const list = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit, status } = req.query;
    const result = await ordersService.list(req.user!.id, req.user!.role, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      status: status as string,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await ordersService.getById(req.params.id as string, req.user!.id);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const order = await ordersService.updateStatus(req.params.id as string, req.user!.id, status);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const cancel = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await ordersService.cancel(req.params.id as string, req.user!.id);
    res.json(order);
  } catch (error) {
    next(error);
  }
};
