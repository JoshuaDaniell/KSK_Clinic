import { Building2, CalendarPlus, Clock, Info, MapPin, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { CLINIC_INFO } from '../data/clinic';

export function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="Visit K.S.K Orthocare Clinic at JB Estate, Avadi, Chennai for outpatient consultations, department guidance, and patient support."
        breadcrumbs={[{ label: 'Contact Us' }]}
        backgroundImage="/images/clinic/contact-hero-bg.jpg"
      />

      <section className="section section--alabaster">
        <div className="container">
          <div className="location-grid">
            <div className="contact-card">
              <div>
                <p className="section-header__eyebrow">Clinic Reception & Address</p>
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
                  Our outpatient clinic desk assists patients with registration,
                  departmental direction across all 14 specialties, and verified
                  consultant schedules.
                </p>

                <div className="contact-detail-list">
                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <MapPin size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Clinic Address</p>
                      <p className="contact-detail__value">
                        {CLINIC_INFO.addressLine1}
                        <br />
                        {CLINIC_INFO.addressLine2}
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Building2 size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Front-Desk Coordination</p>
                      <p className="contact-detail__value">
                        {CLINIC_INFO.receptionNotice}
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Clock size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Specialist Availability</p>
                      <p className="contact-detail__value">
                        Verified department consultation hours are confirmed
                        directly at the JB Estate reception desk.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <Link to="/book-appointment" className="btn btn--primary">
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
                <Link to="/departments" className="btn btn--navy">
                  Explore 14 Departments
                </Link>
                <Link to="/patient-information" className="btn btn--outline">
                  What to Bring to Clinic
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
                <h3>JB Estate, Avadi, Chennai</h3>
                <p>
                  K.S.K Orthocare Clinic is located at 12, 1st Main Road, JB
                  Estate, Avadi, Chennai, Tamil Nadu – 600054. Designed for
                  convenient local outpatient visits across Avadi and adjoining
                  West Chennai neighbourhoods.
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
                  <Info
                    size={18}
                    style={{ color: 'var(--color-teal-light)', flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <p style={{ fontSize: 'var(--text-xs)', color: '#E2E8F0', margin: 0 }}>
                    You can submit an online appointment request across any of our
                    14 departments or visit our JB Estate reception desk directly
                    for walk-in registration.
                  </p>
                </div>
              </div>

              <div className="location-landmarks">
                <div>
                  <p className="location-landmark__label">Street</p>
                  <p className="location-landmark__val">1st Main Road, No. 12</p>
                </div>
                <div>
                  <p className="location-landmark__label">Area</p>
                  <p className="location-landmark__val">JB Estate, Avadi</p>
                </div>
                <div>
                  <p className="location-landmark__label">City & State</p>
                  <p className="location-landmark__val">Chennai, Tamil Nadu</p>
                </div>
                <div>
                  <p className="location-landmark__label">PIN Code</p>
                  <p className="location-landmark__val">600054</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <VerifiedNotice
              title="Accurate Clinic Information Commitment"
              message="Official clinic telephone numbers, email addresses, and individual consultant timings will be displayed here only once formally verified by clinic administration."
            />
          </div>
        </div>
      </section>
    </>
  );
}
