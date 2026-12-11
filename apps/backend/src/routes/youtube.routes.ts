import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { requireAdminAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

export const youtubeRouter = Router();

interface YoutubeVideoDto {
  id: number;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  displayOrder: number;
  isPublished: boolean;
}

let apiCache: { expiresAt: number; videos: YoutubeVideoDto[] } | null = null;

function mapRow(row: {
  id: number;
  video_id: string;
  title: string;
  thumbnail_url: string;
  video_url: string;
  display_order: number;
  is_published: boolean;
}): YoutubeVideoDto {
  return {
    id: row.id,
    videoId: row.video_id,
    title: row.title,
    thumbnailUrl: row.thumbnail_url,
    videoUrl: row.video_url,
    displayOrder: row.display_order,
    isPublished: row.is_published,
  };
}

async function fetchFromYoutubeDataApi(): Promise<YoutubeVideoDto[] | null> {
  if (!env.YOUTUBE_API_KEY || !env.YOUTUBE_CHANNEL_ID) return null;
  if (apiCache && Date.now() < apiCache.expiresAt) {
    return apiCache.videos;
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('channelId', env.YOUTUBE_CHANNEL_ID);
    url.searchParams.set('maxResults', '3');
    url.searchParams.set('order', 'date');
    url.searchParams.set('type', 'video');
    url.searchParams.set('key', env.YOUTUBE_API_KEY);

    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
        };
      }>;
    };

    const items = (data.items ?? [])
      .filter((item) => item.id?.videoId && item.snippet?.title)
      .slice(0, 3)
      .map((item, idx) => {
        const videoId = item.id!.videoId!;
        return {
          id: idx + 1,
          videoId,
          title: item.snippet!.title!,
          thumbnailUrl:
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          displayOrder: idx + 1,
          isPublished: true,
        };
      });

    if (items.length > 0) {
      apiCache = { expiresAt: Date.now() + 10 * 60 * 1000, videos: items };
      return items;
    }
    return null;
  } catch {
    return null;
  }
}

youtubeRouter.get('/videos', async (_req, res, next) => {
  try {
    const apiVideos = await fetchFromYoutubeDataApi();
    if (apiVideos) {
      res.json({ source: 'youtube_api', videos: apiVideos });
      return;
    }

    const dbRes = await query<{
      id: number;
      video_id: string;
      title: string;
      thumbnail_url: string;
      video_url: string;
      display_order: number;
      is_published: boolean;
    }>(
      `SELECT id, video_id, title, thumbnail_url, video_url, display_order, is_published
       FROM youtube_videos
       WHERE is_published = TRUE
       ORDER BY display_order ASC, id ASC
       LIMIT 3`
    );

    res.json({
      source: 'database',
      videos: dbRes.rows.map(mapRow),
    });
  } catch (err) {
    next(err);
  }
});

const videoSchema = z.object({
  videoId: z.string().trim().min(5).max(32),
  title: z.string().trim().min(3).max(220),
  thumbnailUrl: z.string().trim().url().optional(),
  videoUrl: z.string().trim().url().optional(),
  displayOrder: z.coerce.number().int().min(0).max(500).default(0),
  isPublished: z.boolean().default(true),
});

youtubeRouter.get(
  '/admin/all',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const result = await query<{
        id: number;
        video_id: string;
        title: string;
        thumbnail_url: string;
        video_url: string;
        display_order: number;
        is_published: boolean;
      }>(
        `SELECT id, video_id, title, thumbnail_url, video_url, display_order, is_published
         FROM youtube_videos
         ORDER BY display_order ASC, id ASC`
      );
      res.json({ videos: result.rows.map(mapRow) });
    } catch (err) {
      next(err);
    }
  }
);

youtubeRouter.post(
  '/admin',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const input = videoSchema.parse(req.body);
      const thumbnailUrl =
        input.thumbnailUrl ||
        `https://i.ytimg.com/vi/${input.videoId}/hqdefault.jpg`;
      const videoUrl =
        input.videoUrl || `https://www.youtube.com/watch?v=${input.videoId}`;

      const insertRes = await query<{ id: number }>(
        `INSERT INTO youtube_videos (video_id, title, thumbnail_url, video_url, display_order, is_published)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          input.videoId,
          input.title,
          thumbnailUrl,
          videoUrl,
          input.displayOrder,
          input.isPublished,
        ]
      );
      res.status(201).json({ id: insertRes.rows[0].id });
    } catch (err) {
      next(err);
    }
  }
);

youtubeRouter.patch(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, 'Invalid video ID.');
      }

      const patch = videoSchema.partial().parse(req.body);
      const fields: string[] = [];
      const values: unknown[] = [];

      if (patch.videoId !== undefined) {
        values.push(patch.videoId);
        fields.push(`video_id = $${values.length}`);
      }
      if (patch.title !== undefined) {
        values.push(patch.title);
        fields.push(`title = $${values.length}`);
      }
      if (patch.thumbnailUrl !== undefined) {
        values.push(patch.thumbnailUrl);
        fields.push(`thumbnail_url = $${values.length}`);
      }
      if (patch.videoUrl !== undefined) {
        values.push(patch.videoUrl);
        fields.push(`video_url = $${values.length}`);
      }
      if (patch.displayOrder !== undefined) {
        values.push(patch.displayOrder);
        fields.push(`display_order = $${values.length}`);
      }
      if (patch.isPublished !== undefined) {
        values.push(patch.isPublished);
        fields.push(`is_published = $${values.length}`);
      }

      if (fields.length === 0) {
        throw new HttpError(400, 'No fields provided to update.');
      }

      values.push(id);
      const updateRes = await query(
        `UPDATE youtube_videos SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${values.length}`,
        values
      );
      if (updateRes.rowCount === 0) {
        throw new HttpError(404, 'Video entry not found.');
      }
      res.json({ message: 'YouTube video updated.' });
    } catch (err) {
      next(err);
    }
  }
);

youtubeRouter.delete(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, 'Invalid video ID.');
      }
      const del = await query('DELETE FROM youtube_videos WHERE id = $1', [id]);
      if (del.rowCount === 0) {
        throw new HttpError(404, 'Video entry not found.');
      }
      res.json({ message: 'YouTube video deleted.' });
    } catch (err) {
      next(err);
    }
  }
);
