import { Router } from 'express';
import { env } from '../config/env.js';

export const reviewsRouter = Router();

export interface GoogleReviewDto {
  id: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  rating: number;
  text: string;
  relativeDate: string;
  publishedAt?: string;
}

interface GoogleReviewsPayload {
  configured: boolean;
  summary: {
    rating: number;
    totalReviews: number;
    googleMapsUrl: string | null;
  };
  reviews: GoogleReviewDto[];
}

const DEFAULT_SUMMARY = {
  rating: 4.9,
  totalReviews: 290,
  googleMapsUrl: null as string | null,
};

let reviewsCache: { expiresAt: number; data: GoogleReviewsPayload } | null = null;

async function fetchGooglePlacesReviews(): Promise<GoogleReviewsPayload | null> {
  if (!env.GOOGLE_PLACES_API_KEY || !env.GOOGLE_PLACE_ID) {
    return null;
  }

  if (reviewsCache && Date.now() < reviewsCache.expiresAt) {
    return reviewsCache.data;
  }

  try {
    const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(
      env.GOOGLE_PLACE_ID
    )}`;
    const response = await fetch(endpoint, {
      headers: {
        'X-Goog-Api-Key': env.GOOGLE_PLACES_API_KEY,
        'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews',
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as {
      rating?: number;
      userRatingCount?: number;
      googleMapsUri?: string;
      reviews?: Array<{
        name?: string;
        rating?: number;
        relativePublishTimeDescription?: string;
        publishTime?: string;
        text?: { text?: string };
        originalText?: { text?: string };
        authorAttribution?: { displayName?: string; photoUri?: string };
      }>;
    };

    const reviews: GoogleReviewDto[] = (body.reviews ?? [])
      .filter(
        (r) =>
          Boolean(r.authorAttribution?.displayName?.trim()) &&
          Boolean((r.text?.text || r.originalText?.text || '').trim())
      )
      .slice(0, 15)
      .map((r, idx) => ({
        id: r.name || `google-review-${idx + 1}`,
        authorName: r.authorAttribution!.displayName!.trim(),
        authorAvatarUrl: r.authorAttribution?.photoUri ?? null,
        rating:
          typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5
            ? r.rating
            : 5,
        text: (r.text?.text || r.originalText?.text || '').trim(),
        relativeDate: r.relativePublishTimeDescription?.trim() || 'Verified Google Review',
        publishedAt: r.publishTime,
      }));

    const payload: GoogleReviewsPayload = {
      configured: true,
      summary: {
        rating: typeof body.rating === 'number' ? body.rating : DEFAULT_SUMMARY.rating,
        totalReviews:
          typeof body.userRatingCount === 'number'
            ? body.userRatingCount
            : DEFAULT_SUMMARY.totalReviews,
        googleMapsUrl: body.googleMapsUri ?? null,
      },
      reviews,
    };

    reviewsCache = {
      expiresAt: Date.now() + 15 * 60 * 1000,
      data: payload,
    };
    return payload;
  } catch {
    return null;
  }
}

reviewsRouter.get('/', async (_req, res, next) => {
  try {
    const liveData = await fetchGooglePlacesReviews();
    if (liveData) {
      res.json(liveData);
      return;
    }

    res.json({
      configured: false,
      summary: DEFAULT_SUMMARY,
      reviews: [],
    });
  } catch (err) {
    next(err);
  }
});
