import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarPlus,
  Clock,
  GraduationCap,
  Stethoscope,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { CLINIC_INFO } from '../data/clinic';
import {
  OFFICIAL_DOCTORS,
  type OfficialDoctorProfile,
  resolveDoctorSpeciality,
} from '../data/doctors';
import { type ApiDoctor, api } from '../lib/api';

interface DisplayDoctor extends OfficialDoctorProfile {
  hasConfiguredSchedule?: boolean;
}

function buildFallbackDoctors(): DisplayDoctor[] {
  return OFFICIAL_DOCTORS.map((doc) => ({
    ...doc,
    hasConfiguredSchedule: false,
  }));
}

function mapApiDoctor(doc: ApiDoctor): DisplayDoctor {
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
    hasConfiguredSchedule: doc.hasConfiguredSchedule,
  };
}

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

export function DoctorsPage() {
  const [doctors, setDoctors] = useState<DisplayDoctor[]>(buildFallbackDoctors);

  useEffect(() => {
    let active = true;
    api
      .getDoctors()
      .then((res) => {
        if (active && res.doctors.length > 0) {
          setDoctors(res.doctors.map(mapApiDoctor));
        }
      })
      .catch(() => {
        // Keep official verified fallback profiles when offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHero
        title="Meet Our Doctors"
        subtitle="Verified medical leadership and specialist clinicians at K.S.K Orthocare Clinic, Avadi."
        breadcrumbs={[{ label: 'Doctors' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Official Clinical Leadership"
            title="Qualified Medical Professionals"
            lead="Credentials and Tamil Nadu Medical Council (TNMC) registration numbers published directly from K.S.K Orthocare Clinic's official documentation."
          />

          <div className="official-doctors-grid">
            {doctors.map((doc) => (
              <article key={doc.slug} className="doctor-profile-card">
                <div className="doctor-profile-card__media">
                  {doc.profileImageUrl ? (
                    <img
                      src={doc.profileImageUrl}
                      alt={doc.fullName}
                      className={
                        doc.slug.includes('fathima')
                          ? 'doctor-portrait--fathima'
                          : 'doctor-portrait--meeran'
                      }
                    />
                  ) : (
                    <div className="doctor-profile-card__monogram" aria-hidden="true">
                      <span className="doctor-profile-card__monogram-letters">
                        {getInitials(doc.fullName)}
                      </span>
                      <span className="doctor-profile-card__monogram-label">
                        Verified Clinician Profile
                      </span>
                    </div>
                  )}
                </div>

                <div className="doctor-profile-card__content">
                  <div className="doctor-profile-card__top">
                    <span className="doctor-profile-card__designation">
                      <Stethoscope size={14} aria-hidden="true" />
                      <span>{doc.designation}</span>
                    </span>
                    {doc.tnmcRegNo && (
                      <span className="doctor-profile-card__reg">
                        <BadgeCheck size={14} aria-hidden="true" />
                        <span>TNMC Reg. No: {doc.tnmcRegNo}</span>
                      </span>
                    )}
                  </div>

                  <h2 className="doctor-profile-card__name">{doc.fullName}</h2>

                  <div className="doctor-profile-card__meta-list">
                    <div className="doctor-profile-card__meta-item">
                      <GraduationCap size={16} aria-hidden="true" />
                      <span>{doc.qualifications}</span>
                    </div>

                    <div className="doctor-profile-card__meta-item">
                      <Stethoscope size={16} aria-hidden="true" />
                      <span>{doc.speciality}</span>
                    </div>

                    {doc.fellowship && (
                      <div className="doctor-profile-card__meta-item">
                        <Award size={16} aria-hidden="true" />
                        <span>{doc.fellowship}</span>
                      </div>
                    )}

                    <div className="doctor-profile-card__meta-item">
                      <Clock size={16} aria-hidden="true" />
                      <span>
                        {doc.hasConfiguredSchedule
                          ? 'Consultation timings available in the booking calendar.'
                          : 'Consultation timings confirmed directly by clinic reception or via admin scheduling.'}
                      </span>
                    </div>
                  </div>

                  {doc.consultationFee !== null && (
                    <p className="doctor-profile-card__fee">
                      Consultation Fee: ₹{doc.consultationFee.toFixed(0)}
                    </p>
                  )}

                  <div className="doctor-profile-card__actions">
                    <Link
                      to={`/doctors/${doc.slug}`}
                      className="btn btn--secondary"
                    >
                      <span>View Profile</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/book-appointment?${
                        doc.id ? `doctorId=${doc.id}&` : ''
                      }department=${encodeURIComponent(doc.departmentSlug)}`}
                      className="btn btn--primary"
                    >
                      <CalendarPlus size={15} aria-hidden="true" />
                      <span>Book Appointment</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <VerifiedNotice
              title="Verified Consultant Policy"
              message={CLINIC_INFO.verifiedDoctorNotice}
            />
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div>
            <p className="section-header__eyebrow">Care Scope</p>
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.4rem' }}>
              Explore Our 13 Official Medical Services
            </h2>
            <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
              View detailed scopes for fracture care, joint pain treatment, diagnostics,
              general medicine, pediatric and geriatric care.
            </p>
          </div>
          <Link to="/services" className="btn btn--navy">
            <span>Explore Medical Services</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
