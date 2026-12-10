import { useEffect, useState } from 'react';
import { ArrowRight, CalendarPlus, CheckCircle2, Stethoscope, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DepartmentIcon } from '../components/DepartmentIcon';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { CLINIC_INFO } from '../data/clinic';
import { DEPARTMENTS } from '../data/departments';
import { type ApiDoctor, api } from '../lib/api';

export function DoctorsPage() {
  const [liveDoctors, setLiveDoctors] = useState<ApiDoctor[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getDoctors()
      .then((res) => {
        if (active) setLiveDoctors(res.doctors);
      })
      .catch(() => {
        if (active) setLiveDoctors([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHero
        title="Doctors & Clinical Team"
        subtitle="Verified specialists and department-wise consultation units at K.S.K Orthocare Clinic, Avadi."
        breadcrumbs={[{ label: 'Doctors' }]}
      />

      {loaded && liveDoctors.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <SectionHeader
              eyebrow="Verified Consultants"
              title="Available Specialists"
              lead="Select a verified specialist below to book an outpatient appointment directly."
            />

            <div className="team-grid">
              {liveDoctors.map((doc) => {
                const initials = doc.fullName
                  .replace(/^Dr\.?\s*/i, '')
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();

                return (
                  <article key={doc.id} className="role-card">
                    <div>
                      <div className="role-card__header">
                        <span className="doctor-avatar" style={{ width: '52px', height: '52px' }}>
                          {doc.profileImageUrl ? (
                            <img src={doc.profileImageUrl} alt={doc.fullName} />
                          ) : (
                            initials || <Stethoscope size={20} />
                          )}
                        </span>
                        <div>
                          <p className="role-card__dept">{doc.departmentName}</p>
                          <h2 className="role-card__title">{doc.fullName}</h2>
                        </div>
                      </div>
                      <p
                        style={{
                          fontSize: 'var(--text-xs)',
                          fontWeight: 600,
                          color: 'var(--color-teal-hover)',
                          marginBottom: '0.35rem',
                        }}
                      >
                        {doc.qualifications}
                      </p>
                      <p className="role-card__desc">{doc.speciality}</p>
                      {doc.consultationFee !== null && (
                        <p
                          style={{
                            fontSize: 'var(--text-xs)',
                            fontWeight: 700,
                            color: 'var(--color-navy)',
                            marginBottom: '0.875rem',
                          }}
                        >
                          Consultation Fee: ₹{doc.consultationFee.toFixed(0)}
                        </p>
                      )}
                    </div>

                    <div className="role-card__footer">
                      <Link
                        to={`/book-appointment?department=${encodeURIComponent(
                          doc.departmentSlug ?? ''
                        )}&doctorId=${doc.id}`}
                        className="btn btn--primary"
                        style={{ width: '100%', padding: '0.55rem 0.875rem', fontSize: 'var(--text-xs)' }}
                      >
                        <CalendarPlus size={14} aria-hidden="true" />
                        <span>Book Appointment</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Governance"
            title="Department Specialist Units"
            lead="K.S.K Orthocare Clinic operates across 14 medical specialties. Verified consultant profiles and schedules configured by clinic administration appear automatically above."
          />

          <div style={{ marginBottom: '2rem' }}>
            <VerifiedNotice
              title="Verified Consultant Information Policy"
              message={CLINIC_INFO.verifiedDoctorNotice}
            />
          </div>

          <div className="team-grid">
            {DEPARTMENTS.map((dept) => (
              <article key={dept.id} className="role-card">
                <div>
                  <div className="role-card__header">
                    <span className="role-card__avatar">
                      <DepartmentIcon icon={dept.icon} size={22} />
                    </span>
                    <div>
                      <p className="role-card__dept">{dept.category}</p>
                      <h2 className="role-card__title">
                        {dept.name} Specialist Unit
                      </h2>
                    </div>
                  </div>

                  <p className="role-card__desc">{dept.tagline}</p>

                  <ul
                    className="feature-list"
                    style={{ marginTop: '0.75rem', marginBottom: '1rem', gap: '0.5rem' }}
                  >
                    {dept.clinicalFocus.slice(0, 2).map((focus) => (
                      <li
                        key={focus}
                        className="feature-list__item"
                        style={{ fontSize: 'var(--text-xs)' }}
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>{focus}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="role-card__footer" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    to={`/book-appointment?department=${encodeURIComponent(dept.slug)}`}
                    className="btn btn--primary"
                    style={{ padding: '0.45rem 0.75rem', fontSize: 'var(--text-xs)' }}
                  >
                    <CalendarPlus size={13} aria-hidden="true" />
                    <span>Book Appointment</span>
                  </Link>
                  <Link
                    to={`/departments/${dept.slug}`}
                    className="role-card__link"
                  >
                    <UserCheck size={13} aria-hidden="true" />
                    <span>Scope</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
