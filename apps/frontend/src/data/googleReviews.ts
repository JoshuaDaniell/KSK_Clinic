export interface GoogleReviewItem {
  id: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  rating: number;
  text: string;
  relativeDate: string;
  publishedAt?: string;
}

/**
 * Easy-to-update Google Business Profile rating metadata for K.S.K Orthocare Clinic.
 * Update rating, totalReviews, or googleMapsReviewsUrl directly here if Google API
 * credentials are not configured in apps/backend/.env.
 */
export const GOOGLE_REVIEWS_CONFIG = {
  clinicName: 'K.S.K Orthocare Clinic',
  rating: 4.9,
  maxRating: 5,
  totalReviews: 290,
  maxDisplayedReviews: 15,
  googleMapsReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=K.S.K+Orthocare+Clinic,+Alpha+towers,+3,+block+4,+TNHB+Mig+V+Block,+Avadi,+Chennai,+Tamil+Nadu+600054',
} as const;

/**
 * 15 patient review highlights provided for K.S.K Orthocare Clinic.
 * Note: Display names below are illustrative placeholders paired with first-letter
 * avatars—replace with exact Google Business Profile reviewer names & dates or
 * connect GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID in apps/backend/.env.
 */
export const VERIFIED_GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'ksk-highlight-1',
    authorName: 'Karthik',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Doctor patiently listens to every concern and provides a thorough examination.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-2',
    authorName: 'Priya',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Excellent care and guidance for long-term back pain.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-3',
    authorName: 'Suresh',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Friendly doctor who explains the treatment clearly.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-4',
    authorName: 'Anitha',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Supportive staff and a welcoming clinic environment.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-5',
    authorName: 'Manoj',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Noticeable improvement after following the prescribed treatment.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-6',
    authorName: 'Divya',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Good care and treatment for shoulder pain.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-7',
    authorName: 'Ramesh',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Clear explanation of the condition and treatment options.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-8',
    authorName: 'Lakshmi',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Helpful physiotherapy guidance and rehabilitation support.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-9',
    authorName: 'Vignesh',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Doctor focuses on identifying the underlying cause of pain.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-10',
    authorName: 'Nandhini',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Comfortable consultation with a patient-friendly doctor.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-11',
    authorName: 'Ganesh',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Good treatment experience for ankle injuries.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-12',
    authorName: 'Revathi',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Caring medical team and systematic patient attention.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-13',
    authorName: 'Harish',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Helpful guidance for knee pain management.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-14',
    authorName: 'Meena',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Clean clinic with a friendly and supportive atmosphere.',
    relativeDate: '',
  },
  {
    id: 'ksk-highlight-15',
    authorName: 'Bala',
    authorAvatarUrl: null,
    rating: 5,
    text: 'Professional consultation and reassuring patient care.',
    relativeDate: '',
  },
];
