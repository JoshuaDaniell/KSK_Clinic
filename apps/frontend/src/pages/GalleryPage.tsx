import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { GALLERY_ITEMS, type GalleryItem } from '../data/gallery';
import { api } from '../lib/api';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getGalleryImages()
      .then((res) => {
        if (active && res.images.length > 0) {
          setItems(res.images);
        }
      })
      .catch(() => {
        // Fallback to static supplied clinic gallery items if backend isn't connected
      });
    return () => {
      active = false;
    };
  }, []);

  // Only display categories that match the supplied/published photographs
  const availableCategories = useMemo(() => {
    const uniqueCats = Array.from(new Set(items.map((item) => item.category)));
    return ['All', ...uniqueCats];
  }, [items]);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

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
        title="Clinic Photo Gallery"
        subtitle="Explore authentic photographs of K.S.K Orthocare Clinic—our consultation rooms, diagnostic X-ray suite, observation ward, orthopaedic bracing unit, and community outreach."
        breadcrumbs={[{ label: 'Gallery' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="K.S.K Orthocare Clinic • Avadi"
            title="Inside Our Clinic & Community Care"
            lead="Select any category below or click any photograph to inspect it in full-screen lightbox view."
          />

          <div
            className="dept-filter-bar"
            role="tablist"
            aria-label="Gallery category filter"
          >
            {availableCategories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`filter-pill${selectedCategory === category ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedCategory(category);
                  setLightboxIndex(null);
                }}
              >
                {category === 'All' ? `All Photographs (${items.length})` : category}
              </button>
            ))}
          </div>

          <div className="masonry-gallery">
            {visibleItems.map((item, idx) => (
              <article key={item.id} className="masonry-item">
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIndex(idx);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: 0,
                    border: 0,
                    background: 'transparent',
                    textAlign: 'left',
                  }}
                  aria-label={`Open ${item.title} in full-screen lightbox`}
                >
                  <div className="masonry-item__img-wrap">
                    <img
                      src={item.imageUrl}
                      alt={item.altText}
                      loading="lazy"
                    />
                    <span className="masonry-item__zoom-pill">
                      <ZoomIn size={12} aria-hidden="true" />
                      <span>View</span>
                    </span>
                  </div>
                </button>
                <div className="masonry-item__body">
                  <p className="gallery-card__cat">{item.category}</p>
                  <h2 className="gallery-card__title">{item.title}</h2>
                  {item.caption && (
                    <p className="gallery-card__caption">{item.caption}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeLightboxItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            onClick={() => setLightboxIndex(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              backgroundColor: 'rgba(10, 37, 64, 0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: 'var(--color-white)',
                borderRadius: 'var(--radius-md)',
                maxWidth: '960px',
                width: '100%',
                maxHeight: '92vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '0.875rem 1.25rem',
                  borderBottom: '1px solid var(--color-border)',
                  flexShrink: 0,
                }}
              >
                <div>
                  <p className="gallery-card__cat" style={{ marginBottom: 0 }}>
                    {activeLightboxItem.category} • {(lightboxIndex ?? 0) + 1} /{' '}
                    {visibleItems.length}
                  </p>
                  <h3 style={{ fontSize: 'var(--text-base)' }}>
                    {activeLightboxItem.title}
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={zoomed ? 'Reset zoom' : 'Zoom image'}
                  >
                    {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={goPrev}
                    aria-label="Previous photograph"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={goNext}
                    aria-label="Next photograph"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close lightbox"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#071A2E',
                  maxHeight: '72vh',
                  overflow: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.altText}
                  onClick={() => setZoomed((z) => !z)}
                  style={{
                    maxHeight: zoomed ? 'none' : '70vh',
                    width: zoomed ? '140%' : 'auto',
                    maxWidth: zoomed ? 'none' : '100%',
                    objectFit: 'contain',
                    cursor: zoomed ? 'zoom-out' : 'zoom-in',
                    transition: 'width 200ms ease',
                  }}
                />
              </div>

              {activeLightboxItem.caption && (
                <div style={{ padding: '0.875rem 1.25rem', flexShrink: 0 }}>
                  <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
                    {activeLightboxItem.caption}
                  </p>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
