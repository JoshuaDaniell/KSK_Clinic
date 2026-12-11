import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarPlus,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import { OFFICIAL_DOCTORS, type OfficialDoctorProfile } from '../data/doctors';
import {
  type MedicalServiceItem,
  OFFICIAL_SERVICES,
  getOfficialServiceBySlug,
} from '../data/services';
import { type ApiDoctor, api } from '../lib/api';

function mapApiDoctorToCard(doc: ApiDoctor): OfficialDoctorProfile {
  return {
    id: doc.id,
    slug:
      doc.slug ||
      doc.fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    fullName: doc.fullName,
    designation: doc.designation || 'Consultant',
    qualifications: doc.qualifications,
    speciality: doc.speciality,
    fellowship: doc.fellowship,
    tnmcRegNo: doc.tnmcRegNo || '',
    departmentId: doc.departmentId,
    departmentSlug: doc.departmentSlug || 'orthopedics',
    departmentName: doc.departmentName,
    profileImageUrl: doc.profileImageUrl,
    consultationFee: doc.consultationFee ?? null,
    bio: doc.bio || doc.speciality,
    isActive: doc.isActive ?? true,
  };
}

export function ServiceDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [allServices, setAllServices] =
    useState<MedicalServiceItem[]>(OFFICIAL_SERVICES);
  const [service, setService] = useState<MedicalServiceItem | null>(() =>
    getOfficialServiceBySlug(slug) ?? null
  );
  const [doctors, setDoctors] =
    useState<OfficialDoctorProfile[]>(OFFICIAL_DOCTORS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      api.getServices().catch(() => ({ services: OFFICIAL_SERVICES })),
      api.getServiceBySlug(slug).catch(() => {
        const local = getOfficialServiceBySlug(slug);
        return local ? { service: local } : null;
      }),
      api.getDoctors().catch(() => ({ doctors: [] as ApiDoctor[] })),
    ])
      .then(([servicesRes, detailRes, doctorsRes]) => {
        if (!active) return;
        if (servicesRes.services.length > 0) {
          setAllServices(servicesRes.services);
        }
        setService(detailRes?.service ?? getOfficialServiceBySlug(slug) ?? null);
        if (doctorsRes.doctors.length > 0) {
          setDoctors(doctorsRes.doctors.map(mapApiDoctorToCard));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const relevantDoctors = useMemo(() => {
    if (!service) return doctors;
    const isMedicalOrPediatric = [
      'general-medicine',
      'pediatric-care',
      'geriatric-care',
      'home-visit-consultation',
      'diagnostic-services',
      'rheumatoid-arthritis',
    ].includes(service.slug);

    const preferred = doctors.filter((doc) => {
      if (service.linkedDepartmentSlug && doc.departmentSlug === service.linkedDepartmentSlug) {
        return true;
      }
      if (isMedicalOrPediatric && doc.slug.includes('fathima')) return true;
      if (!isMedicalOrPediatric && doc.slug.includes('meeran')) return true;
      return false;
    });

    return preferred.length > 0 ? preferred : doctors;
  }, [doctors, service]);

  const relatedServices = useMemo(() => {
    if (!service) return [];
    return allServices
      .filter((item) => item.slug !== service.slug)
      .slice(0, 3);
  }, [allServices, service]);

  if (!loading && !service) {
    return (
      <>
        <PageHero
          title="Service Not Found"
          subtitle="The requested medical service could not be located."
          breadcrumbs={[
            { label: 'Medical Services', to: '/services' },
            { label: 'Not Found' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container" style={{ textAlign: 'center', maxWidth: '560px' }}>
            <h2 style={{ marginBottom: '0.75rem' }}>
              Medical Service Unavailable
            </h2>
            <p style={{ marginBottom: '1.5rem' }}>
              Please return to our official Medical Services directory to explore all
              available services at K.S.K Orthocare Clinic.
            </p>
            <Link to="/services" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>View All Medical Services</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  const activeService = service ?? OFFICIAL_SERVICES[0];

  return (
    <>
      <PageHero
        title={activeService.title}
        subtitle={activeService.subtitle || activeService.shortDescription}
        breadcrumbs={[
          { label: 'Medical Services', to: '/services' },
          { label: activeService.title },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container service-detail-layout">
          <div className="service-detail-main">
            <div className="service-detail-image-wrap">
              <img
                src={
                  activeService.imageUrl ||
                  `/images/services/${activeService.slug}.jpg`
                }
                alt={activeService.imageAlt || activeService.title}
              />
            </div>

            <article className="info-card">
              <p className="section-header__eyebrow">Clinical Overview</p>
              <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.85rem' }}>
                {activeService.title}
              </h2>
              <p style={{ lineHeight: 1.75, color: 'var(--color-steel)', margin: 0 }}>
                {activeService.overview}
              </p>
            </article>

            {activeService.whatItInvolves.length > 0 && (
              <article className="info-card">
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem' }}>
                  What This Service Involves
                </h2>
                <ul className="feature-list" style={{ marginTop: 0 }}>
                  {activeService.whatItInvolves.map((item) => (
                    <li key={item} className="feature-list__item">
                      <CheckCircle2 size={17} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {activeService.whenToSeekCare.length > 0 && (
              <article className="info-card">
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem' }}>
                  When to Seek Medical Evaluation
                </h2>
                <ul className="feature-list" style={{ marginTop: 0 }}>
                  {activeService.whenToSeekCare.map((item) => (
                    <li key={item} className="feature-list__item">
                      <Stethoscope size={17} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {activeService.facilitiesNote && (
              <article className="info-card">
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
                  <Building2 size={15} aria-hidden="true" />
                  <span>Available Clinic Support</span>
                </div>
                <p style={{ margin: 0, lineHeight: 1.7, color: 'var(--color-steel)' }}>
                  {activeService.facilitiesNote}
                </p>
              </article>
            )}

            <div className="verified-notice">
              <ShieldCheck size={20} aria-hidden="true" />
              <div>
                <strong>Clinical Guidance Notice:</strong> Information on this page
                provides general patient orientation. Individual suitability,
                diagnostic testing, and treatment protocols are determined only after
                in-person assessment by a qualified K.S.K Orthocare clinician.
              </div>
            </div>
          </div>

          <aside className="service-detail-sidebar">
            <div className="info-card" style={{ borderTop: '4px solid var(--color-teal)' }}>
              <h3 style={{ marginBottom: '0.5rem', fontSize: 'var(--text-lg)' }}>
                Schedule Consultation
              </h3>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-steel)',
                  marginBottom: '1.25rem',
                }}
              >
                Request an outpatient appointment for {activeService.title} or speak
                with our clinic reception desk.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Link
                  to={`/book-appointment?service=${encodeURIComponent(
                    activeService.slug
                  )}`}
                  className="btn btn--primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <CalendarPlus size={16} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="btn btn--secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Phone size={15} aria-hidden="true" />
                  <span>Call {CLINIC_INFO.phoneDisplay}</span>
                </a>
              </div>

              <hr
                style={{
                  border: 0,
                  borderTop: '1px solid var(--color-border)',
                  margin: '1.25rem 0',
                }}
              />

              <div style={{ display: 'flex', gap: '0.6rem', fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                <MapPin size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--color-teal)' }} />
                <div>
                  <strong style={{ color: 'var(--color-navy)', display: 'block', marginBottom: '0.2rem' }}>
                    {CLINIC_INFO.name}
                  </strong>
                  <span>{CLINIC_INFO.fullAddress}</span>
                </div>
              </div>
            </div>

            <div className="info-card">
              <h3 style={{ marginBottom: '1rem', fontSize: 'var(--text-lg)' }}>
                Consultants
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {relevantDoctors.map((doc) => (
                  <div
                    key={doc.slug}
                    style={{
                      padding: '0.9rem',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-alabaster)',
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 0.2rem',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 700,
                        color: 'var(--color-teal-hover)',
                      }}
                    >
                      {doc.designation}
                    </p>
                    <h4 style={{ margin: '0 0 0.25rem', fontSize: 'var(--text-md)' }}>
                      {doc.fullName}
                    </h4>
                    <p
                      style={{
                        margin: '0 0 0.35rem',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-steel)',
                      }}
                    >
                      {doc.qualifications}
                    </p>
                    <p
                      style={{
                        margin: '0 0 0.75rem',
                        fontSize: '0.72rem',
                        color: 'var(--color-steel)',
                      }}
                    >
                      TNMC Reg. No: {doc.tnmcRegNo}
                    </p>
                    <Link
                      to={`/doctors/${doc.slug}`}
                      className="role-card__link"
                    >
                      <span>View Doctor Profile</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.75rem',
            }}
          >
            <div>
              <p className="section-header__eyebrow">Continue Exploring</p>
              <h2 style={{ fontSize: 'var(--text-2xl)', margin: 0 }}>
                Related Medical Services
              </h2>
            </div>
            <Link to="/services" className="btn btn--secondary">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>All Medical Services</span>
            </Link>
          </div>

          <div className="medical-services-grid">
            {relatedServices.map((rel) => (
              <article key={rel.slug} className="medical-service-card">
                <Link
                  to={`/services/${rel.slug}`}
                  className="medical-service-card__media"
                >
                  <img
                    src={rel.imageUrl || `/images/services/${rel.slug}.jpg`}
                    alt={rel.imageAlt || rel.title}
                    loading="lazy"
                  />
                </Link>
                <div className="medical-service-card__body">
                  {rel.subtitle && (
                    <p className="medical-service-card__subtitle">{rel.subtitle}</p>
                  )}
                  <h3 className="medical-service-card__title">
                    <Link to={`/services/${rel.slug}`}>{rel.title}</Link>
                  </h3>
                  <p className="medical-service-card__desc">{rel.shortDescription}</p>
                </div>
                <div className="medical-service-card__footer">
                  <Link
                    to={`/services/${rel.slug}`}
                    className="btn btn--secondary medical-service-card__btn"
                  >
                    <span>Learn More</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/book-appointment?service=${encodeURIComponent(rel.slug)}`}
                    className="btn btn--primary medical-service-card__btn"
                  >
                    <CalendarPlus size={14} aria-hidden="true" />
                    <span>Book</span>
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
