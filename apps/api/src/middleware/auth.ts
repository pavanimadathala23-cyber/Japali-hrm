import type { NextFunction, Request, Response } from 'express';
import { hasPermission, type Permission, RoleCode } from '@hrms/shared';
import { verifyAccessToken, type AccessTokenPayload } from '../lib/jwt.js';
import { AppError } from './errorHandler.js';

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(new AppError(401, 'UNAUTHORIZED', 'Missing or invalid authorization header'));
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new AppError(401, 'TOKEN_EXPIRED_OR_INVALID', 'Access token is invalid or expired'));
  }
}

export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }
    if (!hasPermission(req.user.role, permission)) {
      next(new AppError(403, 'FORBIDDEN', `Missing required permission: ${permission}`));
      return;
    }
    next();
  };
}

export function requireRole(...roles: RoleCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'Insufficient role privileges'));
      return;
    }
    next();
  };
}
