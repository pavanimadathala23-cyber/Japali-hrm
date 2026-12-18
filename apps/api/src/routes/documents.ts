import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { createDocumentUploadUrlSchema, DocumentCategory, hasPermission } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { compressFileBuffer } from '../lib/compression.js';
import { createPresignedDownloadUrl, createPresignedUploadUrl, uploadBufferToS3 } from '../lib/s3.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const documentsRouter = Router();

documentsRouter.use(authenticate);

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

documentsRouter.post('/upload-url', async (req, res, next) => {
  try {
    const input = createDocumentUploadUrlSchema.parse(req.body);
    const targetEmployeeId = input.employeeId ?? req.user!.employeeId;
    if (!targetEmployeeId) {
      throw new AppError(400, 'EMPLOYEE_REQUIRED', 'Employee ID is required');
    }

    const isSelf = targetEmployeeId === req.user!.employeeId;
    if (!isSelf && !hasPermission(req.user!.role, 'employee:write')) {
      throw new AppError(403, 'FORBIDDEN', 'Cannot upload documents for another employee');
    }

    const employee = await prisma.employee.findUnique({ where: { id: targetEmployeeId } });
    if (!employee) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    const safeName = sanitizeFileName(input.fileName);
    const storageKey = `companies/${employee.companyId}/employees/${employee.id}/${input.category}/${crypto.randomUUID()}-${safeName}`;
    const uploadUrl = await createPresignedUploadUrl(storageKey, input.mimeType);

    const doc = await prisma.employeeDocument.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        category: input.category,
        fileName: input.fileName,
        mimeType: input.mimeType,
        storageKey,
        uploadedById: req.user!.sub,
      },
    });

    res.status(201).json({
      success: true,
      data: { document: doc, uploadUrl, expiresInSeconds: 60 },
    });
  } catch (err) {
    next(err);
  }
});

const compressedUploadSchema = z.object({
  employeeId: z.string().min(1).optional(),
  category: z.nativeEnum(DocumentCategory),
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.string().trim().min(3).max(120),
  base64Content: z.string().min(1),
});

documentsRouter.post('/upload-compressed', async (req, res, next) => {
  try {
    const input = compressedUploadSchema.parse(req.body);
    const targetEmployeeId = input.employeeId ?? req.user!.employeeId;
    if (!targetEmployeeId) {
      throw new AppError(400, 'EMPLOYEE_REQUIRED', 'Employee ID is required');
    }

    const isSelf = targetEmployeeId === req.user!.employeeId;
    if (!isSelf && !hasPermission(req.user!.role, 'employee:write')) {
      throw new AppError(403, 'FORBIDDEN', 'Cannot upload documents for another employee');
    }

    const employee = await prisma.employee.findUnique({ where: { id: targetEmployeeId } });
    if (!employee) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    const rawBuffer = Buffer.from(input.base64Content, 'base64');
    const compressed = await compressFileBuffer({
      buffer: rawBuffer,
      mimeType: input.mimeType,
      fileName: input.fileName,
    });

    const safeName = sanitizeFileName(compressed.fileName);
    const storageKey = `companies/${employee.companyId}/employees/${employee.id}/${input.category}/${crypto.randomUUID()}-${safeName}`;

    await uploadBufferToS3(
      storageKey,
      compressed.buffer,
      compressed.mimeType,
      compressed.contentEncoding,
    );

    const doc = await prisma.employeeDocument.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        category: input.category,
        fileName: compressed.fileName,
        mimeType: compressed.mimeType,
        storageKey,
        originalSize: compressed.originalSize,
        compressedSize: compressed.compressedSize,
        contentEncoding: compressed.contentEncoding ?? null,
        uploadedById: req.user!.sub,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        document: doc,
        originalSize: compressed.originalSize,
        compressedSize: compressed.compressedSize,
        savedPercent: compressed.savedPercent,
      },
    });
  } catch (err) {
    next(err);
  }
});

documentsRouter.get('/', async (req, res, next) => {
  try {
    const canReadAll = hasPermission(req.user!.role, 'employee:read:all');
    const requestedEmployeeId =
      typeof req.query.employeeId === 'string' ? req.query.employeeId : req.user!.employeeId;

    if (!canReadAll && requestedEmployeeId !== req.user!.employeeId) {
      throw new AppError(403, 'FORBIDDEN', 'Cannot list another employee documents');
    }

    const docs = await prisma.employeeDocument.findMany({
      where: {
        companyId: req.user!.companyId,
        employeeId: requestedEmployeeId ?? undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    next(err);
  }
});

documentsRouter.get('/:id/download-url', async (req, res, next) => {
  try {
    const doc = await prisma.employeeDocument.findUnique({ where: { id: req.params.id } });
    if (!doc) {
      throw new AppError(404, 'DOCUMENT_NOT_FOUND', 'Document not found');
    }

    const isOwner = doc.employeeId === req.user!.employeeId;
    const isHrOrAdmin = hasPermission(req.user!.role, 'employee:read:all');
    if (!isOwner && !isHrOrAdmin) {
      throw new AppError(403, 'FORBIDDEN', 'Access denied to this document');
    }

    const downloadUrl = await createPresignedDownloadUrl(doc.storageKey);
    res.status(200).json({
      success: true,
      data: { downloadUrl, expiresInSeconds: 60 },
    });
  } catch (err) {
    next(err);
  }
});
