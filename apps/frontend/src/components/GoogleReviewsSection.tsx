import { useEffect, useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import {
  GOOGLE_REVIEWS_CONFIG,
  type GoogleReviewItem,
  VERIFIED_GOOGLE_REVIEWS,
} from '../data/googleReviews';
import { api } from '../lib/api';

function GoogleGLogo({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function getReviewerInitial(name: string): string {
  const firstChar = name.trim().charAt(0);
  return firstChar ? firstChar.toUpperCase() : 'P';
}

function ReviewAvatar({
  name,
  avatarUrl,
}: {
  name: string;
  avatarUrl?: string | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (avatarUrl && !imgFailed) {
    return (
      <span className="google-review-card__avatar">
        <img
          src={avatarUrl}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className="google-review-card__avatar" aria-hidden="true">
      {getReviewerInitial(name)}
    </span>
  );
}

function ReviewCard({ review }: { review: GoogleReviewItem }) {
  const clampedStars = Math.max(1, Math.min(5, Math.round(review.rating || 5)));

  return (
    <article className="google-review-card">
      <div className="google-review-card__top">
        <div className="google-review-card__author-wrap">
          <ReviewAvatar name={review.authorName} avatarUrl={review.authorAvatarUrl} />
          <div>
            <h3 className="google-review-card__author">{review.authorName}</h3>
            {review.relativeDate && (
              <div className="google-review-card__date">{review.relativeDate}</div>
            )}
          </div>
        </div>

        <span className="google-review-card__badge" title="Google Review">
          <GoogleGLogo size={14} />
        </span>
      </div>

      <div
        className="google-review-card__stars"
        aria-label={`${clampedStars} out of 5 stars`}
      >
        {Array.from({ length: 5 }).map((_, idx) => (
          <Star
            key={idx}
            size={15}
            fill={idx < clampedStars ? '#F59E0B' : 'none'}
            color={idx < clampedStars ? '#F59E0B' : '#CBD5E1'}
            aria-hidden="true"
          />
        ))}
      </div>

      <p className="google-review-card__text">{review.text}</p>
    </article>
  );
}

function ReviewMarqueeRow({
  items,
  direction,
  ariaLabel,
}: {
  items: GoogleReviewItem[];
  direction: 'rtl' | 'ltr';
  ariaLabel: string;
}) {
  if (items.length === 0) return null;

  // Ensure each marquee group is wide enough on large desktops for a seamless -50% loop
  const minGroupCards = 6;
  const paddedGroup: GoogleReviewItem[] = [];
  while (paddedGroup.length < Math.max(items.length, minGroupCards)) {
    for (const item of items) {
      paddedGroup.push(item);
      if (paddedGroup.length >= Math.max(items.length, minGroupCards)) break;
    }
  }

  const durationSec = Math.max(30, paddedGroup.length * 6);

  return (
    <div
      className={`reviews-marquee reviews-marquee--${direction}`}
      aria-label={ariaLabel}
    >
      <div
        className="reviews-marquee__track"
        style={{
          ['--marquee-duration' as string]: `${durationSec}s`,
        }}
      >
        <div className="reviews-marquee__group">
          {paddedGroup.map((rev, idx) => (
            <ReviewCard key={`primary-${rev.id}-${idx}`} review={rev} />
          ))}
        </div>
        <div className="reviews-marquee__group" aria-hidden="true">
          {paddedGroup.map((rev, idx) => (
            <ReviewCard key={`clone-${rev.id}-${idx}`} review={rev} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function GoogleReviewsSection() {
  const [rating, setRating] = useState<number>(GOOGLE_REVIEWS_CONFIG.rating);
  const [totalReviews, setTotalReviews] = useState<number>(
    GOOGLE_REVIEWS_CONFIG.totalReviews
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState<string>(
    GOOGLE_REVIEWS_CONFIG.googleMapsReviewsUrl
  );
  const [reviews, setReviews] = useState<GoogleReviewItem[]>(() =>
    VERIFIED_GOOGLE_REVIEWS.slice(0, GOOGLE_REVIEWS_CONFIG.maxDisplayedReviews)
  );

  useEffect(() => {
    let active = true;
    api
      .getGoogleReviews()
      .then((res) => {
        if (!active) return;
        if (res.configured) {
          setRating(res.summary.rating);
          setTotalReviews(res.summary.totalReviews);
          if (res.summary.googleMapsUrl) {
            setGoogleMapsUrl(res.summary.googleMapsUrl);
          }
          if (res.reviews.length > 0) {
            setReviews(
              res.reviews.slice(0, GOOGLE_REVIEWS_CONFIG.maxDisplayedReviews)
            );
          }
        }
      })
      .catch(() => {
        // Keep configured summary and verified review records when API is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const topRowReviews = reviews.filter((_, idx) => idx % 2 === 0);
  const bottomRowReviews =
    reviews.length >= 2 ? reviews.filter((_, idx) => idx % 2 === 1) : reviews;

  return (
    <section
      className="section section--white google-reviews-section"
      aria-labelledby="google-reviews-heading"
    >
      <div className="container">
        <div className="google-reviews-header">
          <div>
            <p className="section-header__eyebrow">Google Patient Reviews</p>
            <h2 id="google-reviews-heading" className="section-header__title">
              What Our Patients Say
            </h2>
            <p className="section-header__lead" style={{ marginTop: '0.35rem' }}>
              Trusted care. Real experiences. Healthier lives.
            </p>
          </div>

          <div className="google-reviews-summary-card">
            <div className="google-reviews-summary__brand">
              <span className="google-reviews-summary__logo">
                <GoogleGLogo size={24} />
              </span>
              <div>
                <div className="google-reviews-summary__score-row">
                  <strong className="google-reviews-summary__score">
                    {rating.toFixed(1)}/5
                  </strong>
                  <div
                    className="google-reviews-summary__stars"
                    aria-label={`${rating} out of 5 stars on Google`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={15}
                        fill="#F59E0B"
                        color="#F59E0B"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <p className="google-reviews-summary__count">
                  Based on <strong>{totalReviews}</strong> Google reviews
                </p>
              </div>
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              <span>Read All Reviews on Google</span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        {reviews.length > 0 && (
          <div className="reviews-marquee-stack">
            <ReviewMarqueeRow
              items={topRowReviews}
              direction="rtl"
              ariaLabel="Google patient reviews row 1"
            />
            <ReviewMarqueeRow
              items={bottomRowReviews}
              direction="ltr"
              ariaLabel="Google patient reviews row 2"
            />
          </div>
        )}
      </div>
    </section>
  );
}
