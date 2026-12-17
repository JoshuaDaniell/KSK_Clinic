import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Building2,
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { CLINIC_ACHIEVEMENTS } from '../data/achievements';

export function AchievementsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Honours');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(CLINIC_ACHIEVEMENTS.map((item) => item.category)));
    return ['All Honours', ...unique];
  }, []);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All Honours') return CLINIC_ACHIEVEMENTS;
    return CLINIC_ACHIEVEMENTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const activeLightboxItem =
    lightboxIndex !== null && visibleItems[lightboxIndex]
      ? visibleItems[lightboxIndex]
      : null;

  const goPrev = useCallback(() => {
    if (lightboxIndex === null || visibleItems.length === 0) return;
    setZoomed(false);
    setLightboxIndex((lightboxIndex - 1 + visibleItems.length) % visibleItems.length);
  }, [lightboxIndex, visibleItems.length]);

  const goNext = useCallback(() => {
    if (lightboxIndex === null || visibleItems.length === 0) return;
    setZoomed(false);
    setLightboxIndex((lightboxIndex + 1) % visibleItems.length);
  }, [lightboxIndex, visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, goPrev, goNext]);

  return (
    <>
      <PageHero
        title="Awards & Achievements"
        subtitle="National healthcare honours, clinical screening certifications, public health awareness contributions, and community recognition earned by K.S.K Orthocare Clinic."
        breadcrumbs={[
          { label: 'About Us', to: '/about' },
          { label: 'Achievements' },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Recognition & Honours"
            title="Milestones in Orthopaedic & Community Healthcare"
            lead="Browse official awards, commendations, and certificates presented to Dr. K.S.K. Meeran Hussain, Dr. Fathima Afshan H.S, and K.S.K Orthocare Clinic. Click any photograph for full-resolution inspection."
          />

          <div
            className="gallery-filter-bar"
            role="tablist"
            aria-label="Filter achievements by category"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`gallery-filter-btn${selectedCategory === cat ? ' is-active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div
            className={`achievements-grid${visibleItems.length === 2 ? ' achievements-grid--two' : ''}`}
          >
            {visibleItems.map((item, idx) => {
              const isLast = idx === visibleItems.length - 1;
              const spanDesktop =
                isLast && visibleItems.length !== 2 && visibleItems.length % 3 === 1;
              const spanTablet = isLast && visibleItems.length % 2 === 1;

              return (
                <article
                  key={item.id}
                  className={`achievement-card${spanDesktop ? ' achievement-card--span-desktop' : ''}${spanTablet ? ' achievement-card--span-tablet' : ''}`}
                >
                <button
                  type="button"
                  className="achievement-card__media"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIndex(idx);
                  }}
                  aria-label={`View full image for ${item.title}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                  />
                  <span className="achievement-card__zoom">
                    <ZoomIn size={14} aria-hidden="true" />
                    <span>View Full Image</span>
                  </span>
                </button>

                <div className="achievement-card__body">
                  <div className="achievement-card__top">
                    <span className="achievement-card__badge">
                      <Award size={13} aria-hidden="true" />
                      <span>{item.category}</span>
                    </span>
                    <span className="achievement-card__date">
                      <Calendar size={13} aria-hidden="true" />
                      <span>{item.dateLabel}</span>
                    </span>
                  </div>

                  <h2 className="achievement-card__title">{item.title}</h2>
                  <p className="achievement-card__desc">{item.description}</p>

                  <div className="achievement-card__meta">
                    <div className="achievement-card__meta-row">
                      <UserCheck size={14} aria-hidden="true" />
                      <span>
                        <strong>Recipient:</strong> {item.recipient}
                      </span>
                    </div>
                    <div className="achievement-card__meta-row">
                      <Building2 size={14} aria-hidden="true" />
                      <span>
                        <strong>Presented by:</strong> {item.organizer}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>

          <div className="info-card" style={{ marginTop: '2.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
            <div>
              <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-navy)' }}>
                Need an Orthopaedic or Medical Consultation?
              </h3>
              <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                Schedule an appointment online or meet our specialists in Avadi, Chennai.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/doctors" className="btn btn--secondary">
                <span>Meet Our Doctors</span>
              </Link>
              <Link to="/book-appointment" className="btn btn--primary">
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {activeLightboxItem &&
        createPortal(
          <div
            className="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            onClick={() => setLightboxIndex(null)}
          >
            <div className="lightbox-panel" onClick={(e) => e.stopPropagation()}>
              <div className="lightbox-header">
                <div>
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      fontWeight: 700,
                      color: 'var(--color-teal)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {activeLightboxItem.category} • {(lightboxIndex ?? 0) + 1} /{' '}
                    {visibleItems.length}
                  </span>
                  <h3 style={{ margin: '0.15rem 0 0', fontSize: 'var(--text-lg)' }}>
                    {activeLightboxItem.title}
                  </h3>
                </div>

                <div className="lightbox-controls">
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                  >
                    {zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={goPrev}
                    aria-label="Previous achievement"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={goNext}
                    aria-label="Next achievement"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close lightbox"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="lightbox-stage">
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.imageAlt}
                  className={zoomed ? 'is-zoomed' : ''}
                  onClick={() => setZoomed((z) => !z)}
                />
              </div>

              <div className="lightbox-footer">
                <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                  {activeLightboxItem.description}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
