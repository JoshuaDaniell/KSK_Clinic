import { Accessibility, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { CLINIC_FACILITIES } from '../data/clinic';

export function FacilitiesPage() {
  return (
    <>
      <PageHero
        title="Clinic Facilities"
        subtitle="Clean, accessible, and thoughtfully organized outpatient clinical environments engineered for orthopaedic comfort and multispeciality care."
        breadcrumbs={[{ label: 'Facilities' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Infrastructure"
            title="Care Zones at K.S.K Orthocare Clinic"
            lead="Every zone of our Avadi clinic is planned to minimize physical strain—especially for orthopaedic, post-trauma, pediatric, and elderly visitors."
          />

          <div className="facilities-grid">
            {CLINIC_FACILITIES.map((facility) => (
              <article key={facility.id} className="facility-card">
                <div className="facility-card__media">
                  <img src={facility.image} alt={facility.imageAlt} />
                </div>
                <div className="facility-card__body">
                  <p className="facility-card__tag">{facility.category}</p>
                  <h2 className="facility-card__title">{facility.title}</h2>
                  <p className="facility-card__summary">{facility.summary}</p>
                  <ul className="facility-card__list">
                    {facility.highlights.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Safety & Accessibility"
            title="Clinic Environment Standards"
          />

          <div className="feedback-grid">
            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <Accessibility size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.4rem' }}>
                Mobility-Friendly Access
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Step-free entry considerations, wide corridors, and supportive seating
                tailored for fracture, arthritis, and senior patients.
              </p>
            </article>

            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <Sparkles size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.4rem' }}>
                Sterilization & Hygiene
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Scheduled surface sanitization across examination tables, dental
                chairs, physiotherapy plinths, and waiting zones.
              </p>
            </article>

            <article className="card">
              <span className="dept-card__icon" style={{ marginBottom: '1rem' }}>
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.4rem' }}>
                Privacy & Record Safety
              </h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Enclosed consultation suites ensuring respectful patient-doctor
                confidentiality across all medical services and diagnostics.
              </p>
            </article>
          </div>

          <div style={{ marginTop: '2.25rem' }}>
            <Link to="/gallery" className="btn btn--primary">
              View Clinic Photo Gallery
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
