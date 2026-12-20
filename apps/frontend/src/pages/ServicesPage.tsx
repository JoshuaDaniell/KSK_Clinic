import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Phone,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeader } from '../components/SectionHeader';
import { ServiceIcon } from '../components/ServiceIcon';
import { CLINIC_INFO, DIAGNOSTIC_HIGHLIGHTS } from '../data/clinic';
import { type MedicalServiceItem, OFFICIAL_SERVICES } from '../data/services';
import { api } from '../lib/api';

export function ServicesPage() {
  const [services, setServices] = useState<MedicalServiceItem[]>(OFFICIAL_SERVICES);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getServices()
      .then((res) => {
        if (active && res.services.length > 0) {
          setServices(res.services);
        }
      })
      .catch(() => {
        // Fallback to static official services when backend DB is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return services;
    return services.filter((service) => {
      const haystack = [
        service.title,
        service.subtitle ?? '',
        service.shortDescription,
        service.overview,
        service.whatItInvolves.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, services]);

  const scrollToServicesList = () => {
    const target = document.getElementById('medical-services-catalog');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section className="services-hero">
        <div className="container services-hero__grid">
          <div className="services-hero__content">
            <div className="hero__eyebrow">
              <Stethoscope size={15} aria-hidden="true" />
              <span>K.S.K Orthocare Clinic • Medical Services</span>
            </div>
            <h1 className="services-hero__title">
              Comprehensive Healthcare, Focused on You
            </h1>
            <p className="services-hero__subtitle">
              Explore the medical services and healthcare support available at K.S.K
              Orthocare Clinic.
            </p>
            <div className="services-hero__actions">
              <button
                type="button"
                onClick={scrollToServicesList}
                className="btn btn--primary"
              >
                <span>Explore Services</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <Link to="/book-appointment" className="btn btn--navy">
                <CalendarPlus size={16} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <Link to="/contact" className="btn btn--secondary">
                <Phone size={16} aria-hidden="true" />
                <span>Contact Clinic</span>
              </Link>
            </div>
          </div>

          <div className="services-hero__media">
            <img
              src="/images/clinic/hero-orthopaedic-surgeon.jpg"
              alt="Dr. KSK Meeran Hussain consulting at K.S.K Orthocare Clinic"
            />
          </div>
        </div>
      </section>

      <section id="medical-services-catalog" className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Official Clinical Directory"
            title="13 Medical Services Under One Roof"
            lead="Accurate orthopaedic, trauma, medical, diagnostic, and support care structured for patients and families in Avadi and West Chennai."
          />

          <div className="services-search-toolbar">
            <div className="services-search-box">
              <Search size={17} className="services-search-box__icon" aria-hidden="true" />
              <input
                type="search"
                className="form-input services-search-box__input"
                placeholder="Search services (e.g. Fracture, PRP, X-Ray, ECG, Spine, Pediatric, Ambulance)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search medical services"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="services-search-box__clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <p className="services-search-count">
              Showing <strong>{filteredServices.length}</strong> of{' '}
              <strong>{services.length}</strong> Medical Services
            </p>
          </div>

          {filteredServices.length === 0 ? (
            <div className="info-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>
                No matching medical services found
              </h3>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-steel)',
                  maxWidth: '460px',
                  margin: '0 auto 1.25rem',
                }}
              >
                Try another keyword such as &ldquo;Fracture&rdquo;,
                &ldquo;Joint Pain&rdquo;, &ldquo;Physiotherapy&rdquo;, or
                &ldquo;Diagnostic&rdquo;, or reset the search to see all 13 services.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setSearchQuery('')}
              >
                Show All {services.length} Services
              </button>
            </div>
          ) : (
            <div className="medical-services-grid">
              {filteredServices.map((service) => (
                <article key={service.slug} className="medical-service-card">
                  <Link
                    to={`/services/${service.slug}`}
                    className="medical-service-card__media"
                  >
                    <img
                      src={
                        service.imageUrl || `/images/services/${service.slug}.jpg`
                      }
                      alt={service.imageAlt || service.title}
                      loading="lazy"
                    />
                  </Link>

                  <div className="medical-service-card__body">
                    <div className="medical-service-card__icon-row">
                      <span className="medical-service-card__icon">
                        <ServiceIcon slug={service.slug} size={17} />
                      </span>
                      {service.subtitle && (
                        <p className="medical-service-card__subtitle">
                          {service.subtitle}
                        </p>
                      )}
                    </div>
                    <h2 className="medical-service-card__title">
                      <Link to={`/services/${service.slug}`}>
                        {service.title}
                      </Link>
                    </h2>
                    <p className="medical-service-card__desc">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="medical-service-card__footer">
                    <Link
                      to={`/services/${service.slug}`}
                      className="btn btn--secondary medical-service-card__btn"
                    >
                      <span>Learn More</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Support"
            title="Diagnostic Investigations Supporting Your Visit"
            lead="Key outpatient investigations listed for coordinated diagnosis and timely treatment planning."
          />

          <div className="diagnostic-highlights-grid">
            {DIAGNOSTIC_HIGHLIGHTS.map((item) => (
              <div key={item.id} className="info-card">
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: 'var(--color-teal)',
                    fontWeight: 700,
                    fontSize: 'var(--text-sm)',
                    marginBottom: '0.5rem',
                  }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{item.name}</span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-steel)',
                    lineHeight: 1.65,
                  }}
                >
                  {item.summary}
                </p>
              </div>
            ))}
          </div>

          <div
            className="info-card"
            style={{
              marginTop: '1.75rem',
              padding: '2rem 2.25rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              alignItems: 'center',
              gap: '1.75rem',
              background: 'linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 55%, #F8FAFC 100%)',
              border: '2px solid var(--color-teal)',
              borderLeft: '6px solid var(--color-teal)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '9999px',
                  backgroundColor: 'var(--color-teal-light)',
                  color: 'var(--color-teal-hover)',
                  fontWeight: 700,
                  fontSize: 'var(--text-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '0.75rem',
                }}
              >
                <Instagram size={14} aria-hidden="true" />
                <span>Coming Soon &bull; Avadi, Chennai</span>
              </div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--color-navy)', fontSize: 'var(--text-2xl)' }}>
                Dr. Afshan&apos;s Diagnostics
              </h3>
              <p
                style={{
                  margin: '0 0 0.65rem',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 700,
                  color: 'var(--color-teal-hover)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                Advanced &bull; Affordable &bull; Accessible
              </p>
              <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-steel)', lineHeight: 1.7 }}>
                From reliable laboratory testing to digital X-ray services, Dr. Afshan&apos;s
                Diagnostics is opening soon at K.S.K Orthocare, Avadi—bringing better diagnostics
                and better care all under one roof.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '0.85rem',
                padding: '1.35rem 1.5rem',
                backgroundColor: 'var(--color-navy)',
                color: 'var(--color-white)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <strong style={{ color: 'var(--color-white)', fontSize: 'var(--text-base)' }}>
                Watch Our Official Announcement Reel
              </strong>
              <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: '#CBD5E1', lineHeight: 1.6 }}>
                Preview what&apos;s coming next at K.S.K Orthocare, Avadi—laboratory testing and
                digital X-ray services under one roof.
              </p>
              <a
                href="https://www.instagram.com/reel/DfXFgP3gaSa/?cnvx=eWxvbmdnNXA1Z3Np"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
              >
                <Instagram size={15} aria-hidden="true" />
                <span>Watch Reel on Instagram</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            className="contact-banner-strip"
            style={{ marginTop: '1.5rem' }}
          >
            <div>
              <h3 style={{ marginBottom: '0.35rem', color: 'var(--color-navy)' }}>
                Need help selecting the appropriate consultation?
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-steel)',
                }}
              >
                Speak directly with K.S.K Orthocare Clinic at{' '}
                <a
                  href={CLINIC_INFO.phoneHref}
                  style={{ color: 'var(--color-teal-hover)', fontWeight: 700 }}
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>{' '}
                or visit us at {CLINIC_INFO.fullAddress}.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a href={CLINIC_INFO.phoneHref} className="btn btn--navy">
                <Phone size={15} aria-hidden="true" />
                <span>Call {CLINIC_INFO.phoneDisplay}</span>
              </a>
              <Link to="/book-appointment" className="btn btn--primary">
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
