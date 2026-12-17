import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import {
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  passwordResetSchema,
  refreshTokenSchema,
  RoleCode,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import {
  generateNumericOtp,
  sha256,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../lib/jwt.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { logger } from '../config/logger.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    error: { code: 'RATE_LIMITED' },
  },
});

async function findUserByIdentifier(identifier: string) {
  const normalized = identifier.trim();
  return prisma.user.findFirst({
    where: {
      OR: [
        { email: normalized.toLowerCase() },
        { mobile: normalized },
        { employee: { employeeCode: normalized.toUpperCase() } },
      ],
    },
    include: {
      role: true,
      employee: true,
    },
  });
}

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const ipAddress = req.ip ?? null;
    const userAgent = req.get('user-agent') ?? null;

    const user = await findUserByIdentifier(input.identifier);
    if (!user || !user.isActive) {
      await prisma.loginHistory.create({
        data: {
          userId: user?.id ?? null,
          identifier: input.identifier,
          success: false,
          ipAddress,
          userAgent,
          platform: input.platform,
          reason: user ? 'ACCOUNT_INACTIVE' : 'USER_NOT_FOUND',
        },
      });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      await prisma.loginHistory.create({
        data: {
          userId: user.id,
          identifier: input.identifier,
          success: false,
          ipAddress,
          userAgent,
          platform: input.platform,
          reason: 'INVALID_PASSWORD',
        },
      });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: sha256(`${user.id}:${Date.now()}:${Math.random()}`),
        deviceId: input.deviceId ?? null,
        platform: input.platform,
        fcmToken: input.fcmToken ?? null,
        ipAddress,
        userAgent,
        expiresAt,
      },
    });

    const roleCode = user.role.code as RoleCode;
    const accessToken = signAccessToken({
      sub: user.id,
      role: roleCode,
      sessionId: session.id,
      companyId: user.employee?.companyId,
      departmentId: user.employee?.departmentId,
      employeeId: user.employee?.id,
    });
    const refreshToken = signRefreshToken({
      sub: user.id,
      sessionId: session.id,
    });

    await prisma.$transaction([
      prisma.session.update({
        where: { id: session.id },
        data: { refreshTokenHash: sha256(refreshToken) },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      prisma.loginHistory.create({
        data: {
          userId: user.id,
          identifier: input.identifier,
          success: true,
          ipAddress,
          userAgent,
          platform: input.platform,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          mobile: user.mobile,
          role: roleCode,
          employee: user.employee
            ? {
                id: user.employee.id,
                employeeCode: user.employee.employeeCode,
                firstName: user.employee.firstName,
                lastName: user.employee.lastName,
                designation: user.employee.designation,
                companyId: user.employee.companyId,
                branchId: user.employee.branchId,
                departmentId: user.employee.departmentId,
              }
            : null,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired');
    }

    const session = await prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: { include: { role: true, employee: true } } },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new AppError(401, 'SESSION_REVOKED', 'Session is expired or revoked');
    }

    if (session.refreshTokenHash !== sha256(refreshToken)) {
      // Token reuse detected — revoke session immediately
      await prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });
      throw new AppError(401, 'TOKEN_REUSE_DETECTED', 'Session revoked due to token reuse');
    }

    const roleCode = session.user.role.code as RoleCode;
    const newAccessToken = signAccessToken({
      sub: session.user.id,
      role: roleCode,
      sessionId: session.id,
      companyId: session.user.employee?.companyId,
      departmentId: session.user.employee?.departmentId,
      employeeId: session.user.employee?.id,
    });
    const newRefreshToken = signRefreshToken({
      sub: session.user.id,
      sessionId: session.id,
    });

    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: sha256(newRefreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', authenticate, async (req, res, next) => {
  try {
    await prisma.session.updateMany({
      where: { id: req.user!.sessionId, userId: req.user!.sub, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout-all', authenticate, async (req, res, next) => {
  try {
    await prisma.session.updateMany({
      where: { userId: req.user!.sub, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    res.status(200).json({ success: true, message: 'All sessions revoked' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/otp/request', authLimiter, async (req, res, next) => {
  try {
    const input = otpRequestSchema.parse(req.body);
    const user = await findUserByIdentifier(input.identifier);

    if (user && user.isActive) {
      const code = generateNumericOtp();
      await prisma.otpCode.create({
        data: {
          userId: user.id,
          purpose: input.purpose,
          codeHash: sha256(code),
          expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        },
      });
      // Email/SMS dispatch hooks will be wired on Day 12; logged safely only in non-prod
      if (process.env.NODE_ENV !== 'production') {
        logger.debug({ userId: user.id, purpose: input.purpose, code }, 'Generated dev OTP');
      }
    }

    // Always return 200 to prevent account enumeration
    res.status(200).json({
      success: true,
      message: 'If the account exists, a 6-digit OTP has been sent.',
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/otp/verify', authLimiter, async (req, res, next) => {
  try {
    const input = otpVerifySchema.parse(req.body);
    const user = await findUserByIdentifier(input.identifier);
    if (!user) {
      throw new AppError(400, 'INVALID_OTP', 'Invalid or expired OTP');
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        purpose: input.purpose,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || otpRecord.codeHash !== sha256(input.code)) {
      throw new AppError(400, 'INVALID_OTP', 'Invalid or expired OTP');
    }

    res.status(200).json({ success: true, message: 'OTP verified' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/password/reset', authLimiter, async (req, res, next) => {
  try {
    const input = passwordResetSchema.parse(req.body);
    const user = await findUserByIdentifier(input.identifier);
    if (!user) {
      throw new AppError(400, 'INVALID_OTP', 'Invalid or expired OTP');
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        purpose: 'PASSWORD_RESET',
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || otpRecord.codeHash !== sha256(input.code)) {
      throw new AppError(400, 'INVALID_OTP', 'Invalid or expired OTP');
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);
    await prisma.$transaction([
      prisma.otpCode.update({ where: { id: otpRecord.id }, data: { usedAt: new Date() } }),
      prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      prisma.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);

    res.status(200).json({ success: true, message: 'Password updated and active sessions revoked' });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: { role: true, employee: { include: { branch: true, department: true } } },
    });
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        mobile: user.mobile,
        role: user.role.code,
        lastLoginAt: user.lastLoginAt,
        employee: user.employee,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/sessions', authenticate, async (req, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: { userId: req.user!.sub, revokedAt: null, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        deviceId: true,
        platform: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/login-history', authenticate, async (req, res, next) => {
  try {
    const history = await prisma.loginHistory.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Example RBAC-protected admin audit probe endpoint
authRouter.get(
  '/rbac-check/audit',
  authenticate,
  requirePermission('audit:read'),
  (_req, res) => {
    res.status(200).json({ success: true, data: { authorized: true } });
  },
);
