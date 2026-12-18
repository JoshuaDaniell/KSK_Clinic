import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarPlus,
  Clock,
  GraduationCap,
  MapPin,
  Phone,
  Stethoscope,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import {
  OFFICIAL_DOCTORS,
  type OfficialDoctorProfile,
  resolveDoctorSpeciality,
} from '../data/doctors';
import { OFFICIAL_SERVICES } from '../data/services';
import { type ApiDoctor, api } from '../lib/api';

interface DetailedDoctor extends OfficialDoctorProfile {
  confirmedSchedule?: Array<{
    dayOfWeek: number;
    sessionType: 'Morning' | 'Evening';
    startTime: string;
    endTime: string;
  }>;
}

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function mapApiDetail(doc: ApiDoctor): DetailedDoctor {
  const slug =
    doc.slug ||
    doc.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const matchingOfficial = OFFICIAL_DOCTORS.find(
    (item) =>
      item.slug === slug ||
      item.tnmcRegNo === doc.tnmcRegNo ||
      item.fullName.toLowerCase() === doc.fullName.toLowerCase()
  );

  return {
    id: doc.id,
    slug: matchingOfficial?.slug || slug,
    fullName: doc.fullName,
    designation: doc.designation || matchingOfficial?.designation || 'Consultant',
    qualifications: doc.qualifications,
    speciality: resolveDoctorSpeciality(doc.speciality, matchingOfficial),
    fellowship: doc.fellowship ?? matchingOfficial?.fellowship ?? null,
    tnmcRegNo: doc.tnmcRegNo ?? matchingOfficial?.tnmcRegNo ?? '',
    departmentId: doc.departmentId,
    departmentSlug:
      doc.departmentSlug || matchingOfficial?.departmentSlug || 'orthopedics',
    departmentName: doc.departmentName || matchingOfficial?.departmentName || '',
    profileImageUrl:
      doc.profileImageUrl ?? matchingOfficial?.profileImageUrl ?? null,
    bio: doc.bio || matchingOfficial?.bio || doc.speciality,
    consultationFee: doc.consultationFee ?? null,
    isActive: doc.isActive ?? true,
    confirmedSchedule: doc.confirmedSchedule ?? [],
  };
}

export function DoctorDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const initialLocal = OFFICIAL_DOCTORS.find((doc) => doc.slug === slug);

  const [doctor, setDoctor] = useState<DetailedDoctor | null>(
    initialLocal
      ? {
          ...initialLocal,
          consultationFee: null,
          confirmedSchedule: [],
        }
      : null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDoctorBySlug(slug)
      .then((res) => {
        if (active && res.doctor) {
          setDoctor(mapApiDetail(res.doctor));
        }
      })
      .catch(() => {
        const local = OFFICIAL_DOCTORS.find((item) => item.slug === slug);
        if (active && local) {
          setDoctor({
            ...local,
            consultationFee: null,
            confirmedSchedule: [],
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (!loading && !doctor) {
    return (
      <>
        <PageHero
          title="Doctor Profile Not Found"
          subtitle="The requested clinician profile could not be located."
          breadcrumbs={[
            { label: 'Doctors', to: '/doctors' },
            { label: 'Not Found' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container" style={{ textAlign: 'center', maxWidth: '520px' }}>
            <Link to="/doctors" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Return to Doctors</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  const activeDoc: DetailedDoctor = doctor ?? {
    ...OFFICIAL_DOCTORS[0],
    consultationFee: null,
    confirmedSchedule: [],
  };

  const relatedServices = OFFICIAL_SERVICES.filter((svc) => {
    const isMedical = [
      'general-medicine',
      'pediatric-care',
      'geriatric-care',
      'home-visit-consultation',
      'diagnostic-services',
      'rheumatoid-arthritis',
    ].includes(svc.slug);
    return activeDoc.slug.includes('fathima') ? isMedical : !isMedical;
  }).slice(0, 6);

  return (
    <>
      <PageHero
        title={activeDoc.fullName}
        subtitle={`${activeDoc.designation} — ${activeDoc.qualifications}`}
        breadcrumbs={[
          { label: 'Doctors', to: '/doctors' },
          { label: activeDoc.fullName },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container service-detail-layout">
          <div className="service-detail-main">
            <article className="doctor-detail-hero-card">
              <div className="doctor-detail-hero-card__media">
                {activeDoc.profileImageUrl ? (
                  <img
                    src={activeDoc.profileImageUrl}
                    alt={activeDoc.fullName}
                    className={
                      activeDoc.slug.includes('fathima')
                        ? 'doctor-portrait--fathima'
                        : 'doctor-portrait--meeran'
                    }
                  />
                ) : (
                  <div className="doctor-profile-card__monogram" aria-hidden="true">
                    <span className="doctor-profile-card__monogram-letters">
                      {getInitials(activeDoc.fullName)}
                    </span>
                    <span className="doctor-profile-card__monogram-label">
                      K.S.K Orthocare Clinic
                    </span>
                  </div>
                )}
              </div>

              <div className="doctor-detail-hero-card__body">
                <p className="doctor-profile-card__designation">
                  <Stethoscope size={14} aria-hidden="true" />
                  <span>{activeDoc.designation}</span>
                </p>
                <h2 style={{ fontSize: 'var(--text-2xl)', margin: '0.35rem 0 0.75rem' }}>
                  {activeDoc.fullName}
                </h2>

                <div className="doctor-profile-card__meta-list">
                  <div className="doctor-profile-card__meta-item">
                    <GraduationCap size={16} aria-hidden="true" />
                    <span>
                      <strong>Qualifications:</strong> {activeDoc.qualifications}
                    </span>
                  </div>
                  <div className="doctor-profile-card__meta-item">
                    <Stethoscope size={16} aria-hidden="true" />
                    <span>
                      <strong>Specialisation:</strong> {activeDoc.speciality}
                    </span>
                  </div>
                  {activeDoc.fellowship && (
                    <div className="doctor-profile-card__meta-item">
                      <Award size={16} aria-hidden="true" />
                      <span>
                        <strong>Fellowship:</strong> {activeDoc.fellowship}
                      </span>
                    </div>
                  )}
                  {activeDoc.tnmcRegNo && (
                    <div className="doctor-profile-card__meta-item">
                      <BadgeCheck size={16} aria-hidden="true" />
                      <span>
                        <strong>TNMC Registration Number:</strong>{' '}
                        {activeDoc.tnmcRegNo}
                      </span>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    marginTop: '1.25rem',
                  }}
                >
                  <Link
                    to={`/book-appointment?${
                      activeDoc.id ? `doctorId=${activeDoc.id}&` : ''
                    }department=${encodeURIComponent(activeDoc.departmentSlug)}`}
                    className="btn btn--primary"
                  >
                    <CalendarPlus size={16} aria-hidden="true" />
                    <span>Book Appointment</span>
                  </Link>
                  <a href={CLINIC_INFO.phoneHref} className="btn btn--secondary">
                    <Phone size={15} aria-hidden="true" />
                    <span>Call {CLINIC_INFO.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </article>

            <article className="info-card">
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.75rem' }}>
                Clinical Scope
              </h2>
              <p style={{ lineHeight: 1.75, color: 'var(--color-steel)', margin: 0 }}>
                {activeDoc.bio}
              </p>
            </article>

            <article className="info-card">
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.85rem' }}>
                Related Medical Services
              </h2>
              <div className="related-services-chips">
                {relatedServices.map((svc) => (
                  <Link
                    key={svc.slug}
                    to={`/services/${svc.slug}`}
                    className="service-dept-chip"
                  >
                    <span>{svc.title}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </article>
          </div>

          <aside className="service-detail-sidebar">
            <div className="info-card" style={{ borderTop: '4px solid var(--color-teal)' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  color: 'var(--color-teal)',
                  fontWeight: 700,
                  fontSize: 'var(--text-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '0.5rem',
                }}
              >
                <Clock size={15} aria-hidden="true" />
                <span>Consultation Availability</span>
              </div>

              {activeDoc.confirmedSchedule &&
              activeDoc.confirmedSchedule.length > 0 ? (
                <ul className="schedule-list">
                  {activeDoc.confirmedSchedule.map((slot, index) => (
                    <li key={`${slot.dayOfWeek}-${slot.sessionType}-${index}`}>
                      <strong>{WEEKDAYS[slot.dayOfWeek]}</strong>
                      <span>
                        {slot.sessionType}: {slot.startTime} – {slot.endTime}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-steel)', margin: 0 }}>
                  {CLINIC_INFO.openingHoursWeekday}
                  <br />
                  {CLINIC_INFO.openingHoursSunday}
                </p>
              )}

              {activeDoc.consultationFee !== null && (
                <p
                  style={{
                    marginTop: '1rem',
                    marginBottom: 0,
                    fontWeight: 700,
                    color: 'var(--color-navy)',
                  }}
                >
                  Configured Consultation Fee: ₹
                  {activeDoc.consultationFee.toFixed(0)}
                </p>
              )}
            </div>

            <div className="info-card">
              <div
                style={{
                  display: 'flex',
                  gap: '0.65rem',
                  alignItems: 'flex-start',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-steel)',
                }}
              >
                <MapPin
                  size={18}
                  aria-hidden="true"
                  style={{ color: 'var(--color-teal)', flexShrink: 0 }}
                />
                <div>
                  <strong style={{ color: 'var(--color-navy)', display: 'block', marginBottom: '0.25rem' }}>
                    {CLINIC_INFO.name}
                  </strong>
                  <div>{CLINIC_INFO.addressLine1}</div>
                  <div>{CLINIC_INFO.addressLine2}</div>
                  <div style={{ marginTop: '0.6rem' }}>
                    <a
                      href={CLINIC_INFO.phoneHref}
                      style={{ color: 'var(--color-teal-hover)', fontWeight: 700 }}
                    >
                      Phone: {CLINIC_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
