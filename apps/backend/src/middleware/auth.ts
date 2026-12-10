import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export type AdminRole = 'super_admin' | 'admin' | 'desk_staff';

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  fullName: string;
  role: AdminRole;
}

export interface AuthenticatedRequest extends Request {
  admin?: AuthenticatedAdmin;
}

export function signAdminToken(admin: AuthenticatedAdmin): string {
  return jwt.sign(
    {
      sub: String(admin.id),
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

export function signBookingReceiptToken(referenceId: string, mobileNumber: string): string {
  return jwt.sign(
    {
      purpose: 'booking_receipt',
      referenceId,
      mobileNumber,
    },
    env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyBookingReceiptToken(
  token: string
): { referenceId: string; mobileNumber: string } | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      purpose?: string;
      referenceId?: string;
      mobileNumber?: string;
    };
    if (
      decoded.purpose !== 'booking_receipt' ||
      !decoded.referenceId ||
      !decoded.mobileNumber
    ) {
      return null;
    }
    return {
      referenceId: decoded.referenceId,
      mobileNumber: decoded.mobileNumber,
    };
  } catch {
    return null;
  }
}

export function tryExtractAdmin(req: Request): AuthenticatedAdmin | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return null;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub?: string;
      email?: string;
      fullName?: string;
      role?: AdminRole;
    };
    if (!payload.sub || !payload.email || !payload.role) {
      return null;
    }
    return {
      id: Number(payload.sub),
      email: payload.email,
      fullName: payload.fullName ?? 'Clinic Admin',
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const admin = tryExtractAdmin(req);
  if (!admin) {
    res.status(401).json({ error: 'Authentication required. Please sign in as an administrator.' });
    return;
  }
  req.admin = admin;
  next();
}

export function requireRole(allowedRoles: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.admin.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this action.' });
      return;
    }
    next();
  };
}
