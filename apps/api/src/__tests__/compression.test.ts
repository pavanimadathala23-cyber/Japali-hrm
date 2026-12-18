import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { compressFileBuffer } from '../lib/compression.js';

describe('Automatic Image & Document Compression', () => {
  it('compresses large PNG image to high-quality WebP with significant size reduction', async () => {
    const rawPng = await sharp({
      create: {
        width: 1200,
        height: 1200,
        channels: 4,
        background: { r: 158, g: 11, b: 15, alpha: 1 },
      },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();

    const result = await compressFileBuffer({
      buffer: rawPng,
      mimeType: 'image/png',
      fileName: 'id-card.png',
    });

    expect(result.mimeType).toBe('image/webp');
    expect(result.fileName).toBe('id-card.webp');
    expect(result.compressedSize).toBeLessThan(result.originalSize);
    expect(result.savedPercent).toBeGreaterThan(80);
  });

  it('compresses repetitive text/document buffer with Brotli > 90%', async () => {
    const docBuffer = Buffer.from('Japali Smart HRMS Payroll & Attendance Record\n'.repeat(500), 'utf8');

    const result = await compressFileBuffer({
      buffer: docBuffer,
      mimeType: 'text/plain',
      fileName: 'report.txt',
    });

    expect(result.contentEncoding).toBe('br');
    expect(result.compressedSize).toBeLessThan(result.originalSize);
    expect(result.savedPercent).toBeGreaterThan(95);
  });
});
