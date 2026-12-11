import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { query } from '../db/pool.js';
import { tryExtractAdmin } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  type UploadBucket,
  getBucketDirectory,
  isSafeMediaFilename,
} from '../utils/upload.js';

export const mediaRouter = Router();

const VALID_BUCKETS = new Set<UploadBucket>(['blog', 'gallery', 'doctors', 'services']);

// Serve uploaded files safely: unpublished/private files are NEVER exposed publicly.
mediaRouter.get('/:bucket/:filename', async (req, res, next) => {
  try {
    const bucket = req.params.bucket as UploadBucket;
    const filename = req.params.filename;
    if (!VALID_BUCKETS.has(bucket) || !isSafeMediaFilename(filename)) {
      throw new HttpError(404, 'Media asset not found.');
    }

    const admin = tryExtractAdmin(req);
    const mediaApiPath = `/api/media/${bucket}/${filename}`;

    if (!admin) {
      if (bucket === 'gallery') {
        const check = await query(
          'SELECT 1 FROM gallery_images WHERE image_url = $1 AND is_published = TRUE LIMIT 1',
          [mediaApiPath]
        );
        if ((check.rowCount ?? 0) === 0) {
          throw new HttpError(403, 'This image is not publicly published.');
        }
      } else if (bucket === 'blog') {
        const check = await query(
          "SELECT 1 FROM blog_posts WHERE featured_image = $1 AND status = 'published' LIMIT 1",
          [mediaApiPath]
        );
        if ((check.rowCount ?? 0) === 0) {
          throw new HttpError(403, 'This article image is not publicly published.');
        }
      } else if (bucket === 'doctors') {
        const check = await query(
          'SELECT 1 FROM doctors WHERE profile_image_url = $1 AND is_active = TRUE LIMIT 1',
          [mediaApiPath]
        );
        if ((check.rowCount ?? 0) === 0) {
          throw new HttpError(403, 'This doctor image is not publicly published.');
        }
      } else {
        const check = await query(
          'SELECT 1 FROM medical_services WHERE image_url = $1 AND is_published = TRUE LIMIT 1',
          [mediaApiPath]
        );
        if ((check.rowCount ?? 0) === 0) {
          throw new HttpError(403, 'This service image is not publicly published.');
        }
      }
    }

    const dir = getBucketDirectory(bucket);
    const filePath = path.join(dir, filename);

    try {
      await fs.access(filePath);
    } catch {
      throw new HttpError(404, 'Media file does not exist.');
    }

    res.setHeader('Cache-Control', admin ? 'private, max-age=60' : 'public, max-age=86400');
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
});
