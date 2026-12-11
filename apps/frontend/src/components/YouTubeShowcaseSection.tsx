import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Play, X, Youtube } from 'lucide-react';
import {
  OFFICIAL_SOCIAL_CHANNELS,
  OFFICIAL_YOUTUBE_VIDEOS,
  type YoutubeVideoItem,
} from '../data/youtube';
import { api } from '../lib/api';

export function YouTubeShowcaseSection() {
  const [videos, setVideos] = useState<YoutubeVideoItem[]>(
    OFFICIAL_YOUTUBE_VIDEOS
  );
  const [activeVideo, setActiveVideo] = useState<YoutubeVideoItem | null>(null);
  const lastFocusedButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getYoutubeVideos()
      .then((res) => {
        if (active && res.videos && res.videos.length > 0) {
          setVideos(res.videos.filter((v) => v.isPublished).slice(0, 3));
        }
      })
      .catch(() => {
        // Keep verified official clinic videos when backend DB/YouTube API is offline
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeVideo) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeVideo]);

  const openVideoModal = (
    video: YoutubeVideoItem,
    triggerEl: HTMLButtonElement | null
  ) => {
    lastFocusedButtonRef.current = triggerEl;
    setActiveVideo(video);
  };

  const closeModal = () => {
    setActiveVideo(null);
    requestAnimationFrame(() => {
      lastFocusedButtonRef.current?.focus();
    });
  };

  return (
    <section
      className="section section--white yt-showcase-section"
      aria-labelledby="youtube-showcase-heading"
    >
      <div className="container">
        <div className="yt-section-header">
          <div>
            <p className="section-header__eyebrow">K.S.K ORTHOCARE ON YOUTUBE</p>
            <h2
              id="youtube-showcase-heading"
              className="section-header__title"
            >
              Watch. Learn. Stay Healthy.
            </h2>
            <p className="section-header__lead" style={{ maxWidth: '640px' }}>
              Explore healthcare information, orthopaedic guidance and updates
              from K.S.K Orthocare Clinic.
            </p>
          </div>

          <div className="yt-channel-card">
            <div className="yt-channel-card__brand">
              <span className="yt-brand-icon" aria-hidden="true">
                <Youtube size={22} />
              </span>
              <div>
                <p className="yt-channel-card__name">
                  {OFFICIAL_SOCIAL_CHANNELS.youtube.channelName}
                </p>
                <p className="yt-channel-card__sub">
                  Healthcare Knowledge, Straight from Our Clinic
                </p>
              </div>
            </div>

            <p className="yt-channel-card__desc">
              Discover informative videos, orthopaedic education and healthcare
              updates from our medical team.
            </p>

            <a
              href={OFFICIAL_SOCIAL_CHANNELS.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary yt-channel-card__cta"
            >
              <Youtube size={16} aria-hidden="true" />
              <span>Visit Our YouTube Channel</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="yt-videos-grid">
          {videos.slice(0, 3).map((video) => (
            <article key={video.videoId} className="yt-video-card">
              <button
                type="button"
                className="yt-video-card__thumb-btn"
                onClick={(e) => openVideoModal(video, e.currentTarget)}
                aria-label={`Play video: ${video.title}`}
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className="yt-video-card__thumb"
                />
                <span className="yt-video-card__scrim" aria-hidden="true" />
                <span className="yt-video-card__play" aria-hidden="true">
                  <Play size={22} fill="currentColor" />
                </span>
                <span className="yt-video-card__brand-pill">
                  <Youtube size={13} aria-hidden="true" />
                  <span>YouTube</span>
                </span>
              </button>

              <div className="yt-video-card__body">
                <h3 className="yt-video-card__title">{video.title}</h3>
                <div className="yt-video-card__footer">
                  <button
                    type="button"
                    className="btn btn--primary yt-video-card__watch-btn"
                    onClick={(e) => openVideoModal(video, e.currentTarget)}
                  >
                    <Play size={14} aria-hidden="true" />
                    <span>Watch Video</span>
                  </button>
                  <a
                    href={video.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="yt-video-card__ext-link"
                    aria-label={`Open "${video.title}" on YouTube`}
                    title="Open on YouTube"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="yt-subscribe-wrap">
          <a
            href={OFFICIAL_SOCIAL_CHANNELS.youtube.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary yt-subscribe-btn"
          >
            <Youtube size={18} aria-hidden="true" />
            <span>Subscribe to Our YouTube Channel</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>

      {activeVideo &&
        createPortal(
          <div
            className="yt-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="yt-modal-title"
            onClick={closeModal}
          >
            <div
              className="yt-modal-dialog"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="yt-modal-header">
                <div className="yt-modal-title-wrap">
                  <span className="yt-brand-icon yt-brand-icon--sm" aria-hidden="true">
                    <Youtube size={16} />
                  </span>
                  <h3 id="yt-modal-title" className="yt-modal-title">
                    {activeVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  className="yt-modal-close"
                  onClick={closeModal}
                  aria-label="Close video player"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="yt-modal-player-frame">
                <iframe
                  src={`https://www.youtube.com/embed/${encodeURIComponent(
                    activeVideo.videoId
                  )}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="yt-modal-footer">
                <a
                  href={activeVideo.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yt-modal-ext-link"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  <span>Watch Directly on YouTube</span>
                </a>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={closeModal}
                >
                  Close Player
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
