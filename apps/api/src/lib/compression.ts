import { promisify } from 'node:util';
import zlib from 'node:zlib';
import sharp from 'sharp';

const brotliCompress = promisify(zlib.brotliCompress);

export interface CompressedPayload {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  contentEncoding?: 'br';
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
}

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/tiff']);

/**
 * Automatically compresses images (high-quality WebP, max 1920px) and
 * documents/files (Brotli max quality 11) to minimize AWS S3 storage while
 * preserving visual and document fidelity.
 */
export async function compressFileBuffer(params: {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
}): Promise<CompressedPayload> {
  const originalSize = params.buffer.byteLength;

  if (IMAGE_MIME_TYPES.has(params.mimeType.toLowerCase())) {
    const webpBuffer = await sharp(params.buffer)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 6, smartSubsample: true })
      .toBuffer();

    const compressedSize = webpBuffer.byteLength;
    const savedPercent =
      originalSize > 0 ? Math.round(((originalSize - compressedSize) / originalSize) * 1000) / 10 : 0;

    return {
      buffer: compressedSize < originalSize ? webpBuffer : params.buffer,
      mimeType: compressedSize < originalSize ? 'image/webp' : params.mimeType,
      fileName:
        compressedSize < originalSize
          ? params.fileName.replace(/\.[^.]+$/, '.webp')
          : params.fileName,
      originalSize,
      compressedSize: Math.min(compressedSize, originalSize),
      savedPercent: Math.max(0, savedPercent),
    };
  }

  // Non-image documents & files (PDF, DOCX, XLSX, CSV, JSON, TXT): Brotli level 11
  const brotliBuffer = await brotliCompress(params.buffer, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
    },
  });

  if (brotliBuffer.byteLength < originalSize) {
    const compressedSize = brotliBuffer.byteLength;
    const savedPercent =
      originalSize > 0 ? Math.round(((originalSize - compressedSize) / originalSize) * 1000) / 10 : 0;
    return {
      buffer: brotliBuffer,
      mimeType: params.mimeType,
      fileName: params.fileName,
      contentEncoding: 'br',
      originalSize,
      compressedSize,
      savedPercent,
    };
  }

  return {
    buffer: params.buffer,
    mimeType: params.mimeType,
    fileName: params.fileName,
    originalSize,
    compressedSize: originalSize,
    savedPercent: 0,
  };
}
