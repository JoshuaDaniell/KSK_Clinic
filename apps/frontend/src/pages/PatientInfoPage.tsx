import { CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { VerifiedNotice } from '../components/VerifiedNotice';
import {
  CLINIC_INFO,
  FEEDBACK_STANDARDS,
  PATIENT_INFO_SECTIONS,
} from '../data/clinic';

export function PatientInfoPage() {
  return (
    <>
      <PageHero
        title="Patient Information"
        subtitle="Practical preparation checklists, outpatient visit guidance, and our commitment to transparent patient rights and verified feedback."
        breadcrumbs={[{ label: 'Patient Information' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Before Your Visit"
            title="Outpatient Preparation & Visit Guide"
            lead="Being prepared helps your consulting specialist review your medical context clearly and efficiently."
          />

          <div className="guide-grid">
            {PATIENT_INFO_SECTIONS.map((guide) => (
              <article key={guide.id} className="card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    marginBottom: '1rem',
                  }}
                >
                  <FileText
                    size={19}
                    style={{ color: 'var(--color-teal)', flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <h2 style={{ fontSize: 'var(--text-lg)' }}>{guide.title}</h2>
                </div>

                <ul
                  className="feature-list"
                  style={{ marginTop: 0, marginBottom: 0, gap: '0.75rem' }}
                >
                  {guide.items.map((item) => (
                    <li key={item} className="feature-list__item">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Feedback & Quality"
            title="Verified Patient Feedback Standards"
            lead="We maintain strict authenticity around patient feedback and specialist listings."
          />

          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.75rem' }}>
            <VerifiedNotice
              title="Verified Patient Feedback Policy"
              message={CLINIC_INFO.verifiedFeedbackNotice}
            />
            <VerifiedNotice
              title="Specialist Schedules & Credentials"
              message={CLINIC_INFO.verifiedDoctorNotice}
            />
          </div>

          <div className="feedback-grid">
            {FEEDBACK_STANDARDS.map((item) => (
              <article key={item.title} className="card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <ShieldCheck
                    size={18}
                    style={{ color: 'var(--color-teal)' }}
                    aria-hidden="true"
                  />
                  <h3 style={{ fontSize: 'var(--text-base)' }}>{item.title}</h3>
                </div>
                <p style={{ fontSize: 'var(--text-sm)' }}>{item.description}</p>
              </article>
            ))}
          </div>

          <div style={{ marginTop: '2.25rem', display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
            <Link to="/services" className="btn btn--navy">
              Explore Medical Services
            </Link>
            <Link to="/contact" className="btn btn--primary">
              Visit & Contact Details
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
