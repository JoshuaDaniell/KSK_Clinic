import {
  Activity,
  ArrowRight,
  Award,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { CLINIC_INFO, WHY_CHOOSE_PILLARS } from '../data/clinic';
import { OFFICIAL_DOCTORS } from '../data/doctors';
import { GOOGLE_REVIEWS_CONFIG } from '../data/googleReviews';

export function AboutPage() {
  return (
    <>
      <PageHero
        title="About K.S.K Orthocare Clinic"
        subtitle="Trusted bone, joint & family healthcare in Avadi, Chennai — built around clear medical advice, non-operative recovery first, and personal care under one roof."
        breadcrumbs={[{ label: 'About Us' }]}
        waveColor="#FFFFFF"
      />

      {/* Quick Patient Trust Snapshot + Who We Are */}
      <section className="section section--white">
        <div className="container">
          <div className="about-stats-grid" aria-label="Clinic overview highlights">
            <div className="about-stat-card">
              <div className="about-stat-card__value">13 Services</div>
              <div className="about-stat-card__label">All Under One Roof</div>
              <p className="about-stat-card__desc">
                Bones, joints, spine, family medicine, diagnostics & ambulance support.
              </p>
            </div>

            <div className="about-stat-card">
              <div className="about-stat-card__value">
                {GOOGLE_REVIEWS_CONFIG.rating} / {GOOGLE_REVIEWS_CONFIG.maxRating} ★
              </div>
              <div className="about-stat-card__label">
                {GOOGLE_REVIEWS_CONFIG.totalReviews}+ Google Reviews
              </div>
              <p className="about-stat-card__desc">
                Recognised by families across Avadi for attentive outpatient care.
              </p>
            </div>

            <div className="about-stat-card">
              <div className="about-stat-card__value">Non-Operative First</div>
              <div className="about-stat-card__label">Gentle Recovery Focus</div>
              <p className="about-stat-card__desc">
                Conservative bone, joint & physiotherapy care before surgery.
              </p>
            </div>

            <div className="about-stat-card">
              <div className="about-stat-card__value">On-Site Tests</div>
              <div className="about-stat-card__label">Fast Diagnostic Clarity</div>
              <p className="about-stat-card__desc">
                X-Ray, ECG, blood tests & bone density scan support without waiting.
              </p>
            </div>
          </div>

          <div className="split-grid">
            <div>
              <SectionHeader
                eyebrow="Who We Are"
                title="Clear Answers, Honest Care & Comfort for Your Whole Family"
                lead="When bone pain, a sports injury, or an everyday health concern slows you down, you deserve a doctor who listens patiently and explains every option clearly."
              />

              <p style={{ fontSize: 'var(--text-base)', marginBottom: '1rem' }}>
                At <strong>K.S.K Orthocare Clinic</strong>, we focus on helping
                patients regain pain-free movement and long-term health without
                unnecessary confusion or rushed visits. Our care philosophy
                prioritizes <strong>non-operative management for all bones and joints</strong>{' '}
                first—combining accurate diagnosis, guided medication, joint
                therapy, and structured physiotherapy before recommending surgery.
              </p>

              <div className="about-bullet-list">
                <div className="about-bullet-item">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Dedicated Orthopaedic & Trauma Care:</strong> Fractures,
                    arthritis, knee & shoulder pain, spine conditions, sports
                    injuries, and joint replacement guidance.
                  </span>
                </div>
                <div className="about-bullet-item">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Everyday Family Healthcare:</strong> General medicine,
                    diabetes care, women wellness, child health, senior care, home
                    visits, and ambulance coordination.
                  </span>
                </div>
                <div className="about-bullet-item">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Plain-Language Guidance:</strong> We walk you through
                    your X-rays and reports step by step so you always understand
                    your treatment plan.
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <Link to="/book-appointment" className="btn btn--primary">
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
                <Link to="/services" className="btn btn--secondary">
                  <span>Explore 13 Services</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/facilities" className="btn btn--outline">
                  <span>Tour Our Facilities</span>
                </Link>
              </div>
            </div>

            <div className="split-grid__media">
              <div className="media-frame" style={{ aspectRatio: '4 / 3' }}>
                <img
                  src="/images/clinic-reception.jpg"
                  alt="Clean outpatient room and care suite at K.S.K Orthocare Clinic"
                />
              </div>

              <div className="highlight-panel">
                <strong style={{ color: 'var(--color-navy)', fontSize: 'var(--text-sm)' }}>
                  Easy to Reach in Avadi, Chennai
                </strong>
                <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.35rem', display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                  <MapPin size={15} style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                  <span>{CLINIC_INFO.fullAddress}</span>
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.85rem' }}>
                  <a href={CLINIC_INFO.phoneHref} className="btn btn--primary" style={{ padding: '0.5rem 0.9rem', fontSize: 'var(--text-xs)' }}>
                    <Phone size={14} aria-hidden="true" />
                    <span>Call {CLINIC_INFO.phoneDisplay}</span>
                  </a>
                  <a
                    href={CLINIC_INFO.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--outline"
                    style={{ padding: '0.5rem 0.9rem', fontSize: 'var(--text-xs)' }}
                  >
                    <span>Get Directions</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Journey of Growth (2024 -> 2026) */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Our Journey of Growth"
            title="Growing With Your Trust: 2024 to 2026"
            align="center"
          />

          <div className="about-growth-showcase">
            <div className="about-growth-showcase__media">
              <img
                src="/images/clinic/our-journey-growth.jpg"
                alt="K.S.K Orthocare Clinic journey of growth from a 500 sq. ft. clinic in 2024 to a 2,000 sq. ft. world-class orthopaedic facility in 2026"
                loading="lazy"
              />
            </div>
            <p className="about-growth-showcase__desc">
              Founded in Avadi in 2024 as a 500 sq. ft. outpatient clinic, K.S.K
              Orthocare Clinic has expanded by 2026 into a 2,000 sq. ft.
              orthopaedic and multispeciality centre trusted by families across
              Chennai. Bringing together TNMC-registered specialists, on-site
              X-Ray, ECG, and bone density diagnostics, and structured
              physiotherapy under one roof, we remain committed to
              non-operative recovery first and patient-centric care.
            </p>
          </div>
        </div>
      </section>

      {/* Simple 3-Step Patient Journey */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Simple & Comforting Experience"
            title="How Your Visit Works at K.S.K Orthocare"
            lead="We keep your clinic visit simple, transparent, and stress-free from the moment you walk in."
            align="center"
          />

          <div className="about-journey-grid">
            <article className="about-journey-card">
              <div className="about-journey-card__top">
                <span className="about-journey-card__step">Step 01</span>
                <Stethoscope size={20} style={{ color: 'var(--color-teal)' }} aria-hidden="true" />
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)' }}>1. Listen &amp; Examine</h3>
              <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.65 }}>
                Your doctor takes time to listen to your symptoms, review prior
                records, and carefully examine your joint, spine, or general health.
              </p>
            </article>

            <article className="about-journey-card">
              <div className="about-journey-card__top">
                <span className="about-journey-card__step">Step 02</span>
                <Activity size={20} style={{ color: 'var(--color-teal)' }} aria-hidden="true" />
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)' }}>2. Fast Diagnostic Clarity</h3>
              <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.65 }}>
                When needed, digital X-Ray, ECG, blood investigations, or bone
                density checks are arranged right on site—helping you avoid extra trips.
              </p>
            </article>

            <article className="about-journey-card">
              <div className="about-journey-card__top">
                <span className="about-journey-card__step">Step 03</span>
                <ClipboardCheck size={20} style={{ color: 'var(--color-teal)' }} aria-hidden="true" />
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)' }}>3. Personalised Recovery Plan</h3>
              <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.65 }}>
                Receive a clear step-by-step plan—from medication, bracing, or PRP
                care to guided physiotherapy and regular follow-up until you feel better.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Meet Our Qualified Specialists */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Our Medical Team"
            title="Qualified Specialists You Can Trust"
            lead="Experienced, TNMC-registered doctors caring for your bones, joints, and everyday family health."
            action={
              <Link to="/doctors" className="btn btn--outline">
                <span>View Full Doctor Profiles</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="official-doctors-grid">
            {OFFICIAL_DOCTORS.map((doc) => (
              <article key={doc.slug} className="doctor-profile-card">
                <div className="doctor-profile-card__media">
                  {doc.profileImageUrl && (
                    <img
                      src={doc.profileImageUrl}
                      alt={doc.fullName}
                      className={
                        doc.slug === 'dr-fathima-afshan-hs'
                          ? 'doctor-portrait--fathima'
                          : 'doctor-portrait--meeran'
                      }
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="doctor-profile-card__content">
                  <div>
                    <div className="doctor-profile-card__top">
                      <span className="doctor-profile-card__designation">
                        {doc.designation}
                      </span>
                      <span className="doctor-profile-card__reg">
                        TNMC Reg: {doc.tnmcRegNo}
                      </span>
                    </div>
                    <h3 className="doctor-profile-card__name">{doc.fullName}</h3>

                    <div className="doctor-profile-card__meta-list">
                      <div className="doctor-profile-card__meta-item">
                        <Award size={16} aria-hidden="true" />
                        <span>{doc.qualifications}</span>
                      </div>
                      <div className="doctor-profile-card__meta-item">
                        <Stethoscope size={16} aria-hidden="true" />
                        <span>{doc.speciality}</span>
                      </div>
                      {doc.fellowship && (
                        <div className="doctor-profile-card__meta-item">
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>{doc.fellowship}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="doctor-profile-card__actions">
                    <Link
                      to={`/doctors/${doc.slug}`}
                      className="btn btn--outline"
                      style={{ padding: '0.5rem 0.9rem', fontSize: 'var(--text-xs)' }}
                    >
                      <span>View Profile</span>
                    </Link>
                    <Link
                      to={`/book-appointment?doctor=${doc.slug}`}
                      className="btn btn--primary"
                      style={{ padding: '0.5rem 0.9rem', fontSize: 'var(--text-xs)' }}
                    >
                      <CalendarPlus size={14} aria-hidden="true" />
                      <span>Book Consultation</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Mission, Values & Why Families Choose Us */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Our Clinical Values"
            title="What Every Patient Can Expect"
            align="center"
          />

          <div className="feedback-grid" style={{ marginBottom: '2.75rem' }}>
            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <Target size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Patient-First Mission
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Make accurate orthopaedic and multispeciality care easy to access,
                easy to understand, and welcoming for families across Avadi.
              </p>
            </article>

            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Honest Guidance
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Transparent discussions about whether rest, physiotherapy, injections,
                or surgery truly fits your condition—with zero pressure.
              </p>
            </article>

            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <HeartHandshake size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Long-Term Support
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                From urgent care and home visits to ongoing rehabilitation and
                preventive wellness, we stay beside you at every stage of recovery.
              </p>
            </article>
          </div>

          <SectionHeader
            eyebrow="Key Commitments"
            title="Why Families Choose K.S.K Orthocare"
          />

          <div className="services-grid">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="card"
                style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
              >
                <CheckCircle2
                  size={20}
                  style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '2px' }}
                  aria-hidden="true"
                />
                <div>
                  <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.35rem' }}>
                    {pillar.title}
                  </h3>
                  <p style={{ fontSize: 'var(--text-sm)' }}>{pillar.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Friendly Bottom Call to Action */}
      <section className="section section--alabaster" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="about-cta-panel">
            <div>
              <h2>Ready to Feel Better and Move Comfortably?</h2>
              <p>
                Book your consultation online in under a minute, or call our Avadi
                clinic desk directly for timings, home visits, and ambulance support.
              </p>
            </div>
            <div className="about-cta-panel__actions">
              <Link to="/book-appointment" className="btn btn--primary">
                <CalendarPlus size={16} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <a href={CLINIC_INFO.phoneHref} className="btn btn--secondary">
                <Phone size={15} aria-hidden="true" />
                <span>Call {CLINIC_INFO.phoneDisplay}</span>
              </a>
              <Link to="/achievements" className="btn btn--outline-light">
                <Award size={15} aria-hidden="true" />
                <span>Our Achievements</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
