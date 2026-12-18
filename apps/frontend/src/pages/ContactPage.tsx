import {
  Building2,
  CalendarPlus,
  Clock,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ClinicMapCard } from '../components/ClinicMapCard';
import { PageHero } from '../components/PageHero';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { CLINIC_INFO } from '../data/clinic';

export function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="Visit K.S.K Orthocare Clinic at Alpha towers, 3, block 4, TNHB Mig V Block, Avadi, Chennai or call us directly for outpatient assistance."
        breadcrumbs={[{ label: 'Contact Us' }]}
        backgroundImage="/images/clinic/contact-hero-bg.jpg"
      />

      <section className="section section--alabaster">
        <div className="container">
          <div className="location-grid">
            <div className="contact-card">
              <div>
                <p className="section-header__eyebrow">
                  Clinic Reception & Address
                </p>
                <h2
                  style={{
                    fontSize: 'var(--text-2xl)',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  {CLINIC_INFO.name}
                </h2>
                <p style={{ fontSize: 'var(--text-sm)' }}>
                  Our clinic front desk assists patients with appointment
                  scheduling, medical service guidance, and diagnostic
                  coordination.
                </p>

                <div className="contact-detail-list">
                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <MapPin size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Clinic Address</p>
                      <p className="contact-detail__value">
                        <a
                          href={CLINIC_INFO.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open in Google Maps"
                          style={{
                            color: 'inherit',
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                          }}
                        >
                          {CLINIC_INFO.addressLine1}
                          <br />
                          {CLINIC_INFO.addressLine2}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Phone size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">
                        Clinic Telephone (Click to Call)
                      </p>
                      <p className="contact-detail__value">
                        <a
                          href={CLINIC_INFO.phoneHref}
                          style={{
                            color: 'var(--color-teal-hover)',
                            fontWeight: 700,
                            fontSize: 'var(--text-base)',
                          }}
                        >
                          {CLINIC_INFO.phoneDisplay}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Clock size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Opening Hours</p>
                      <p className="contact-detail__value">
                        {CLINIC_INFO.openingHoursWeekday}
                        <br />
                        {CLINIC_INFO.openingHoursSunday}
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Building2 size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">
                        Front-Desk Coordination
                      </p>
                      <p className="contact-detail__value">
                        Call{' '}
                        <a
                          href={CLINIC_INFO.phoneHref}
                          style={{
                            color: 'var(--color-teal-hover)',
                            fontWeight: 700,
                          }}
                        >
                          +91 97914 86151
                        </a>{' '}
                        or visit our Avadi clinic desk for appointment guidance,
                        diagnostic support, home visits, and ambulance
                        coordination.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <a href={CLINIC_INFO.phoneHref} className="btn btn--primary">
                  <Phone size={15} aria-hidden="true" />
                  <span>Call {CLINIC_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={CLINIC_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--navy"
                >
                  <Navigation size={15} aria-hidden="true" />
                  <span>Google Maps Directions</span>
                </a>
                <Link to="/book-appointment" className="btn btn--outline">
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
              </div>
            </div>

            <div className="location-visual">
              <div className="location-visual__grid-bg" aria-hidden="true" />
              <div className="location-visual__content">
                <span className="location-pin-badge">
                  <Navigation size={13} aria-hidden="true" />
                  <span>Clinic Location Guide</span>
                </span>
                <h3>Alpha towers, TNHB Mig V Block</h3>
                <p>
                  {CLINIC_INFO.fullAddress}. Designed for convenient outpatient
                  visits across Avadi and adjoining West Chennai neighbourhoods.
                </p>

                <div
                  style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'rgba(255, 255, 255, 0.07)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                  }}
                >
                  <Building2
                    size={18}
                    style={{
                      color: 'var(--color-teal-light)',
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                    aria-hidden="true"
                  />
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: '#E2E8F0',
                      margin: 0,
                    }}
                  >
                    Request an online outpatient appointment across any of our 13
                    Medical Services or telephone {CLINIC_INFO.phoneDisplay} for
                    walk-in or home-visit coordination.
                  </p>
                </div>

                <ClinicMapCard />
              </div>

              <div className="location-landmarks">
                <div>
                  <p className="location-landmark__label">Building</p>
                  <p className="location-landmark__val">
                    Alpha towers, 3, block 4
                  </p>
                </div>
                <div>
                  <p className="location-landmark__label">Neighbourhood</p>
                  <p className="location-landmark__val">
                    TNHB Mig V Block
                  </p>
                </div>
                <div>
                  <p className="location-landmark__label">City & PIN</p>
                  <p className="location-landmark__val">
                    Avadi, Chennai 600054
                  </p>
                </div>
                <div>
                  <p className="location-landmark__label">Telephone</p>
                  <p className="location-landmark__val">
                    <a
                      href={CLINIC_INFO.phoneHref}
                      style={{ color: '#FFFFFF', textDecoration: 'underline' }}
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <VerifiedNotice
              title="Accurate Clinic Information Commitment"
              message="Published details match K.S.K Orthocare Clinic's official printed brochure. Unverified timings or unconfirmed procedures are not invented."
            />
          </div>
        </div>
      </section>
    </>
  );
}
