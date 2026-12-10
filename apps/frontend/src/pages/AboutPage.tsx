import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { CLINIC_INFO, WHY_CHOOSE_PILLARS } from '../data/clinic';

export function AboutPage() {
  return (
    <>
      <PageHero
        title="About K.S.K Orthocare Clinic"
        subtitle="An orthopaedic-led multispeciality outpatient centre dedicated to disciplined clinical care, clear communication, and accessible healthcare in Avadi, Chennai."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <section className="section section--white">
        <div className="container split-grid">
          <div>
            <SectionHeader
              eyebrow="Who We Are"
              title="Focused Orthopaedic Expertise Backed by Multispeciality Care"
              lead="Located at 12, 1st Main Road, JB Estate, Avadi, K.S.K Orthocare Clinic was established to give families in Avadi and West Chennai reliable access to specialized musculoskeletal care alongside essential medical specialties in a single, calm outpatient facility."
            />

            <p style={{ fontSize: 'var(--text-base)', marginBottom: '1rem' }}>
              Musculoskeletal discomfort, chronic metabolic conditions, and family
              health needs rarely exist in isolation. A patient recovering from a
              fracture may benefit from nutritional recovery guidance; a patient
              managing diabetes benefits from coordinated Endocrinology,
              Ophthalmology, Cardiology, and Dietetics care.
            </p>
            <p style={{ fontSize: 'var(--text-base)', marginBottom: '1.75rem' }}>
              By bringing 14 clearly organized medical departments together under
              one clinical roof, K.S.K Orthocare Clinic reduces fragmented travel
              and promotes coordinated outpatient continuity.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
              <Link to="/departments" className="btn btn--primary">
                <span>Explore 14 Departments</span>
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
                Serving Avadi & Surrounding Communities
              </strong>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.35rem' }}>
                {CLINIC_INFO.fullAddress}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Our Clinical Philosophy"
            title="Mission, Vision & Care Principles"
            align="center"
          />

          <div className="feedback-grid">
            <article className="card">
              <span
                className="dept-card__icon"
                style={{ marginBottom: '1rem' }}
              >
                <Target size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Our Mission
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Deliver accurate, patient-centred orthopaedic and multispeciality
                outpatient care grounded in clinical ethics, clarity, and
                community accessibility.
              </p>
            </article>

            <article className="card">
              <span
                className="dept-card__icon"
                style={{ marginBottom: '1rem' }}
              >
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Clinical Integrity
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Maintain transparent communication on diagnosis, conservative vs.
                rehabilitative pathways, and verified clinical information at every
                step.
              </p>
            </article>

            <article className="card">
              <span
                className="dept-card__icon"
                style={{ marginBottom: '1rem' }}
              >
                <HeartHandshake size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Continuity of Care
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Bridge specialist consultations with physiotherapy, dietetics, and
                preventive family medicine so recovery plans remain practical at
                home.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Key Commitments"
            title="How We Support Patients & Families"
          />

          <div className="services-grid">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <div key={pillar.id} className="card" style={{ display: 'flex', gap: '1rem' }}>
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
    </>
  );
}
