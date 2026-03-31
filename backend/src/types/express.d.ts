import { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  role: string;
  email?: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}
