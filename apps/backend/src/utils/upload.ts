import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { HttpError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
export const BLOG_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'blog');
export const GALLERY_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'gallery');
export const DOCTORS_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'doctors');
export const SERVICES_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'services');

export type UploadBucket = 'blog' | 'gallery' | 'doctors' | 'services';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new HttpError(400, 'Only JPEG, PNG, and WebP images are permitted.'));
      return;
    }
    cb(null, true);
  },
});

function detectImageExtension(buffer: Buffer): '.jpg' | '.png' | '.webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

export function getBucketDirectory(bucket: UploadBucket): string {
  switch (bucket) {
    case 'blog':
      return BLOG_UPLOADS_DIR;
    case 'gallery':
      return GALLERY_UPLOADS_DIR;
    case 'doctors':
      return DOCTORS_UPLOADS_DIR;
    case 'services':
      return SERVICES_UPLOADS_DIR;
  }
}

export async function saveValidatedImage(
  file: Express.Multer.File,
  bucket: UploadBucket
): Promise<{ filename: string; apiUrl: string }> {
  const ext = detectImageExtension(file.buffer);
  if (!ext) {
    throw new HttpError(400, 'Uploaded file is not a valid JPEG, PNG, or WebP image.');
  }

  const targetDir = getBucketDirectory(bucket);
  await fs.mkdir(targetDir, { recursive: true });

  const safeName = `${bucket}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  await fs.writeFile(path.join(targetDir, safeName), file.buffer);

  return {
    filename: safeName,
    apiUrl: `/api/media/${bucket}/${safeName}`,
  };
}

export function isSafeMediaFilename(name: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(name) && !name.includes('..');
}
