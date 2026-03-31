import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import * as usersService from '../services/users.service';

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await usersService.getProfile(req.user!.id);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, phone } = req.body;
    const profile = await usersService.updateProfile(req.user!.id, { name, phone });
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided' });
      return;
    }
    const profile = await usersService.uploadAvatar(req.user!.id, req.file);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await usersService.deleteAccount(req.user!.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
