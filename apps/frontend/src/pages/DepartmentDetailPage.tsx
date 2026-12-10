import { ArrowLeft, ArrowRight, CalendarPlus, CheckCircle2, ClipboardList, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { DepartmentIcon } from '../components/DepartmentIcon';
import { PageHero } from '../components/PageHero';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { CLINIC_INFO } from '../data/clinic';
import { getDepartmentBySlug, getRelatedDepartments } from '../data/departments';

export function DepartmentDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const department = getDepartmentBySlug(slug);

  if (!department) {
    return (
      <>
        <PageHero
          title="Department Not Found"
          subtitle="The requested clinical department page could not be located."
          breadcrumbs={[
            { label: 'Departments', to: '/departments' },
            { label: 'Not Found' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container">
            <div className="card" style={{ maxWidth: '600px' }}>
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.75rem' }}>
                Browse All 14 Clinic Departments
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
                Please return to our complete directory of 14 medical specialties
                at K.S.K Orthocare Clinic, Avadi.
              </p>
              <Link to="/departments" className="btn btn--primary">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to All Departments</span>
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const relatedDepartments = getRelatedDepartments(department.relatedSlugs);

  return (
    <>
      <PageHero
        title={department.name}
        subtitle={department.tagline}
        breadcrumbs={[
          { label: 'Departments', to: '/departments' },
          { label: department.name },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container dept-detail-layout">
          <div>
            <div className="dept-detail-section">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.875rem',
                  marginBottom: '1rem',
                }}
              >
                <span className="dept-card__icon">
                  <DepartmentIcon icon={department.icon} size={22} />
                </span>
                <div>
                  <p className="dept-card__category" style={{ marginBottom: 0 }}>
                    {department.category}
                  </p>
                  <h2 style={{ marginBottom: 0 }}>Department Overview</h2>
                </div>
              </div>
              <p>{department.overview}</p>
            </div>

            <div className="dept-detail-section">
              <h2>Clinical Scope & Focus Areas</h2>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Outpatient services and clinical priorities within the{' '}
                {department.name} department:
              </p>
              <div className="dept-bullet-grid">
                {department.clinicalFocus.map((item) => (
                  <div key={item} className="dept-bullet-item">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="dept-detail-section">
              <h2>Common Conditions Evaluated & Managed</h2>
              <div className="dept-bullet-grid">
                {department.conditionsManaged.map((condition) => (
                  <div key={condition} className="dept-bullet-item">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{condition}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="dept-detail-section">
              <h2>Diagnostic & Care Coordination Approach</h2>
              <ul className="feature-list" style={{ marginBottom: 0 }}>
                {department.diagnosticApproach.map((step) => (
                  <li key={step} className="feature-list__item">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <VerifiedNotice
              title="Consultant Roster & Timings Notice"
              message={CLINIC_INFO.verifiedDoctorNotice}
            />
          </div>

          <aside aria-label="Department quick information">
            <div className="dept-sidebar-card dept-sidebar-card--navy">
              <p
                className="section-header__eyebrow"
                style={{ color: 'var(--color-teal-light)' }}
              >
                Outpatient Visit Guidance
              </p>
              <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.75rem' }}>
                Visit {department.shortTitle}
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
                In-person outpatient registration and consultation guidance are
                available at the JB Estate reception desk.
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  fontSize: 'var(--text-xs)',
                  color: '#E2E8F0',
                  marginBottom: '1.25rem',
                }}
              >
                <MapPin
                  size={16}
                  style={{ color: 'var(--color-teal-light)', flexShrink: 0 }}
                  aria-hidden="true"
                />
                <span>{CLINIC_INFO.fullAddress}</span>
              </div>

              <Link
                to={`/book-appointment?department=${encodeURIComponent(department.slug)}`}
                className="btn btn--primary"
                style={{ width: '100%', marginBottom: '0.625rem' }}
              >
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <Link
                to="/contact"
                className="btn btn--outline-light"
                style={{ width: '100%' }}
              >
                <span>Contact Clinic Desk</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-sidebar-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.75rem',
                }}
              >
                <ClipboardList
                  size={18}
                  style={{ color: 'var(--color-teal)' }}
                  aria-hidden="true"
                />
                <h3 style={{ fontSize: 'var(--text-base)' }}>
                  How to Prepare for Your Visit
                </h3>
              </div>
              <ul className="feature-list" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                {department.visitPreparation.map((prep) => (
                  <li key={prep} className="feature-list__item">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{prep}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="dept-sidebar-card">
              <h3 style={{ fontSize: 'var(--text-base)' }}>
                Coordinated Related Departments
              </h3>
              <p style={{ fontSize: 'var(--text-xs)', marginTop: '0.35rem' }}>
                Specialties commonly paired with {department.name}:
              </p>
              <div className="related-dept-list">
                {relatedDepartments.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/departments/${rel.slug}`}
                    className="related-dept-link"
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <DepartmentIcon icon={rel.icon} size={16} />
                      <span>{rel.name}</span>
                    </span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/departments"
              className="btn btn--outline"
              style={{ width: '100%' }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>All 14 Departments</span>
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
