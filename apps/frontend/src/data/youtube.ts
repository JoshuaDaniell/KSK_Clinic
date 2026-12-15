export const OFFICIAL_SOCIAL_CHANNELS = {
  youtube: {
    name: 'YouTube',
    channelName: 'K.S.K Orthocare Clinic',
    channelId: 'UCSGwrQSpU-4IxS5KUclXH_g',
    url: 'https://www.youtube.com/@K.s.korthocareavadiavadi',
    subscribeUrl: 'https://www.youtube.com/@K.s.korthocareavadiavadi?sub_confirmation=1',
    ctaLabel: 'Watch Our Healthcare Videos',
  },
  instagram: {
    name: 'Instagram',
    handle: '@ksk_orthocare_avadi',
    url: 'https://www.instagram.com/ksk_orthocare_avadi',
    ctaLabel: 'Follow Our Clinic',
  },
  facebook: {
    name: 'Facebook',
    url: 'https://www.facebook.com/watch/?v=2092776228000594',
    ctaLabel: 'Watch Clinic Updates',
  },
} as const;

export interface YoutubeVideoItem {
  id: number;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  displayOrder: number;
  isPublished: boolean;
}

/**
 * Verified public videos from K.S.K Orthocare Clinic's official YouTube channel
 * (https://www.youtube.com/@K.s.korthocareavadiavadi).
 * Used cleanly as fallback when backend YouTube Data API / PostgreSQL is offline.
 */
export const OFFICIAL_YOUTUBE_VIDEOS: YoutubeVideoItem[] = [
  {
    id: 1,
    videoId: 'rt5rKqJ_xe8',
    title: "Best & Worst Exercises for Senior Citizens After 60 | Doctor's Tier List",
    thumbnailUrl: 'https://i.ytimg.com/vi/rt5rKqJ_xe8/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=rt5rKqJ_xe8',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 2,
    videoId: 'LWfiyjgyJ70',
    title: "Which Pillow Is Best for Neck Pain? | Doctor's Pillow Rating in Tamil",
    thumbnailUrl: 'https://i.ytimg.com/vi/LWfiyjgyJ70/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=LWfiyjgyJ70',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 3,
    videoId: '1pmHUegpL_c',
    title: 'Knee Pain Myths vs Facts | Running, Arthritis & Ligament Injuries | KSK Orthocare',
    thumbnailUrl: 'https://i.ytimg.com/vi/1pmHUegpL_c/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=1pmHUegpL_c',
    displayOrder: 3,
    isPublished: true,
  },
];
