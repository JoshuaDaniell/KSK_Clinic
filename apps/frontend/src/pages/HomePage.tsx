import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Award,
  BadgeCheck,
  Bone,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Dumbbell,
  GraduationCap,
  HeartHandshake,
  Layers,
  MapPin,
  Navigation,
  Phone,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ClinicMapCard } from '../components/ClinicMapCard';
import { SectionHeader } from '../components/SectionHeader';
import { ServiceIcon } from '../components/ServiceIcon';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { YouTubeShowcaseSection } from '../components/YouTubeShowcaseSection';
import { BLOG_POSTS, type BlogPostDetail } from '../data/blogs';
import { loadHealthInsights } from '../lib/bloggerFeed';
import {
  CLINIC_FACILITIES,
  CLINIC_INFO,
  DIAGNOSTIC_HIGHLIGHTS,
  type ClinicalPillar,
  WHY_CHOOSE_PILLARS,
} from '../data/clinic';
import { OFFICIAL_DOCTORS, type OfficialDoctorProfile } from '../data/doctors';
import { GALLERY_ITEMS } from '../data/gallery';
import { type MedicalServiceItem, OFFICIAL_SERVICES } from '../data/services';
import { type ApiDoctor, api } from '../lib/api';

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

function mapApiDoctor(doc: ApiDoctor): OfficialDoctorProfile {
  const slug =
    doc.slug ||
    doc.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const matching = OFFICIAL_DOCTORS.find(
    (item) =>
      item.slug === slug ||
      item.tnmcRegNo === doc.tnmcRegNo ||
      item.fullName.toLowerCase() === doc.fullName.toLowerCase()
  );

  return {
    id: doc.id,
    slug: matching?.slug || slug,
    fullName: doc.fullName,
    designation: doc.designation || matching?.designation || 'Consultant',
    qualifications: doc.qualifications,
    speciality: doc.speciality,
    fellowship: doc.fellowship ?? matching?.fellowship ?? null,
    tnmcRegNo: doc.tnmcRegNo ?? matching?.tnmcRegNo ?? '',
    departmentId: doc.departmentId,
    departmentSlug:
      doc.departmentSlug || matching?.departmentSlug || 'orthopedics',
    departmentName: doc.departmentName || matching?.departmentName || '',
    profileImageUrl:
      doc.profileImageUrl ?? matching?.profileImageUrl ?? null,
    consultationFee: doc.consultationFee ?? null,
    bio: doc.bio || matching?.bio || doc.speciality,
    isActive: doc.isActive ?? true,
  };
}

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const [services, setServices] =
    useState<MedicalServiceItem[]>(OFFICIAL_SERVICES);
  const [doctors, setDoctors] = useState<OfficialDoctorProfile[]>(OFFICIAL_DOCTORS);
  const [latestBlogs, setLatestBlogs] = useState<BlogPostDetail[]>(() =>
    BLOG_POSTS.slice(0, 3)
  );

  useEffect(() => {
    let active = true;
    loadHealthInsights()
      .then(({ posts }) => {
        if (active && posts.length > 0) {
          setLatestBlogs(posts.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep bundled official Blogger posts
      });
    api
      .getServices()
      .then((res) => {
        if (active && res.services.length > 0) {
          setServices(res.services);
        }
      })
      .catch(() => {
        // Use official seeded data when backend DB is offline
      });

    api
      .getDoctors()
      .then((res) => {
        if (active && res.doctors.length > 0) {
          setDoctors(res.doctors.map(mapApiDoctor));
        }
      })
      .catch(() => {
        // Use official verified doctors when backend DB is offline
      });

    return () => {
      active = false;
    };
  }, []);

  const renderPillarIcon = (icon: ClinicalPillar['icon']) => {
    switch (icon) {
      case 'bone':
        return <Bone size={20} aria-hidden="true" />;
      case 'userCheck':
        return <UserCheck size={20} aria-hidden="true" />;
      case 'layers':
        return <Layers size={20} aria-hidden="true" />;
      case 'activity':
        return <Activity size={20} aria-hidden="true" />;
      case 'dumbbell':
        return <Dumbbell size={20} aria-hidden="true" />;
      case 'heartHandshake':
        return <HeartHandshake size={20} aria-hidden="true" />;
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="hero hero--animated">
        <motion.div
          className="hero__orb hero__orb--teal"
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [1, 1.07, 1], opacity: [0.85, 1, 0.85] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="hero__orb hero__orb--navy"
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [1, 1.05, 1], x: [0, 12, 0] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="container hero__grid hero__grid--relative">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="hero__eyebrow">
              <Stethoscope size={14} aria-hidden="true" />
              <span>K.S.K Orthocare Clinic • Avadi, Chennai</span>
            </span>

            <h1 className="hero__title">
              Expert Orthopaedic Care.{' '}
              <span className="hero__title-accent">
                Compassionate Healthcare.
              </span>
            </h1>

            <p className="hero__subtitle">
              Dedicated to support your mobility, health and well-being
              through professional medical care.
            </p>

            <div className="hero__actions">
              <Link to="/services" className="btn btn--primary">
                <span>Explore Medical Services</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/doctors" className="btn btn--secondary">
                <UserCheck size={16} aria-hidden="true" />
                <span>Meet Our Doctors</span>
              </Link>
              <Link to="/book-appointment" className="btn btn--navy">
                <CalendarPlus size={16} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>

            <div className="hero__metrics">
              <div>
                <div className="hero__metric-value">13</div>
                <div className="hero__metric-label">Official Medical Services</div>
              </div>
              <div>
                <div className="hero__metric-value">Orthopaedics</div>
                <div className="hero__metric-label">Move Free. Live Full.</div>
              </div>
              <div>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="hero__metric-value"
                  style={{ display: 'inline-block', textDecoration: 'none' }}
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>
                <div className="hero__metric-label">Avadi, Chennai – 600054</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero__media-wrap"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="hero__floating-badge"
              animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <img
                src="/images/ksk-logo.png?v=2"
                alt="K.S.K Orthocare Clinic Crest"
                width={38}
                height={38}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  objectFit: 'contain',
                }}
              />
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                    color: 'var(--color-navy)',
                  }}
                >
                  K.S.K Orthocare Clinic
                </div>
                <div
                  style={{
                    fontSize: '0.6875rem',
                    color: 'var(--color-teal-hover)',
                    fontWeight: 600,
                  }}
                >
                  Orthopaedic & Outpatient Medical Care
                </div>
              </div>
            </motion.div>

            <div className="hero__photo-frame">
              <img
                src="/images/clinic/hero-orthopaedic-surgeon.jpg"
                alt="Dr. KSK Meeran Hussain in consultation suite at K.S.K Orthocare Clinic"
              />
            </div>

            <div className="hero__caption-card">
              <div>
                <p className="hero__caption-title">
                  Dedicated Orthopaedic & General Outpatient Care
                </p>
                <p className="hero__caption-sub">
                  Fracture & joint management, X-ray & ECG diagnostics,
                  physiotherapy, general medicine, pediatric and geriatric care.
                </p>
              </div>
              <Link
                to="/facilities"
                className="btn btn--primary"
                style={{
                  padding: '0.55rem 0.9rem',
                  fontSize: 'var(--text-xs)',
                  flexShrink: 0,
                }}
              >
                <span>Our Facilities</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 1. Clinic Introduction */}
      <section className="section section--white">
        <div className="container intro-split-grid">
          <div>
            <p className="section-header__eyebrow">About K.S.K Orthocare Clinic</p>
            <h2
              style={{
                fontSize: 'var(--text-3xl)',
                lineHeight: 1.2,
                marginBottom: '1rem',
              }}
            >
              Structured Outpatient Care Built on Clinical Integrity
            </h2>
            <p
              style={{
                fontSize: 'var(--text-base)',
                color: 'var(--color-steel)',
                lineHeight: 1.75,
                marginBottom: '1.25rem',
              }}
            >
              K.S.K Orthocare Clinic serves residents across Avadi and West
              Chennai with focused orthopaedic surgery guidance, trauma and
              fracture care, physiotherapy rehabilitation, and essential general,
              pediatric, and geriatric medicine.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              <Link to="/about" className="btn btn--secondary">
                <span>About Our Clinic</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/services" className="btn btn--primary">
                <span>View All 13 Services</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="intro-highlights-panel">
            <div className="info-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--color-teal)',
                  fontWeight: 700,
                  fontSize: 'var(--text-sm)',
                  marginBottom: '0.45rem',
                }}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>Orthopaedic & Trauma Leadership</span>
              </div>
              <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                Comprehensive evaluation for fractures, joint pain, sports ligament
                injuries, spine disorders, and hip & knee replacement planning.
              </p>
            </div>

            <div className="info-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--color-teal)',
                  fontWeight: 700,
                  fontSize: 'var(--text-sm)',
                  marginBottom: '0.45rem',
                }}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>Medical, Pediatric, Geriatric & Home Visit Support</span>
              </div>
              <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                Primary medical care alongside in-house diagnostics, supervised
                physiotherapy, home visit consultations, and ambulance coordination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Medical Services (All 13 Official Services) */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="OUR MEDICAL SERVICES"
            title="Comprehensive Medical Services Under One Roof"
            lead="At K.S.K Orthocare Clinic, we provide orthopaedic-focused care and a range of healthcare services dedicated to support your health, mobility and well-being."
            action={
              <Link to="/services" className="btn btn--secondary">
                <span>View All Services</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="medical-services-grid medical-services-grid--all">
            {services.map((service) => (
              <article key={service.slug} className="medical-service-card">
                <Link
                  to={`/services/${service.slug}`}
                  className="medical-service-card__media"
                >
                  <img
                    src={
                      service.imageUrl || `/images/services/${service.slug}.jpg`
                    }
                    alt={service.imageAlt || service.title}
                    loading="lazy"
                  />
                </Link>
                <div className="medical-service-card__body">
                  <div className="medical-service-card__icon-row">
                    <span className="medical-service-card__icon">
                      <ServiceIcon slug={service.slug} size={16} />
                    </span>
                    {service.subtitle && (
                      <p className="medical-service-card__subtitle">
                        {service.subtitle}
                      </p>
                    )}
                  </div>
                  <h3 className="medical-service-card__title">
                    <Link to={`/services/${service.slug}`}>
                      {service.title}
                    </Link>
                  </h3>
                  <p className="medical-service-card__desc">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="medical-service-card__footer">
                  <Link
                    to={`/services/${service.slug}`}
                    className="btn btn--secondary medical-service-card__btn"
                  >
                    <span>Learn More</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/book-appointment?service=${encodeURIComponent(
                      service.slug
                    )}`}
                    className="btn btn--primary medical-service-card__btn"
                  >
                    <CalendarPlus size={14} aria-hidden="true" />
                    <span>Book Appointment</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
            <Link to="/services" className="btn btn--navy">
              <span>View All Services</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Meet Our Doctors */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Medical Leadership"
            title="Meet Our Doctors"
            lead="Verified consultants with Tamil Nadu Medical Council (TNMC) registration numbers from our official clinic document."
            action={
              <Link to="/doctors" className="btn btn--secondary">
                <span>Full Doctor Directory</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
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
                    <div
                      className="doctor-profile-card__monogram"
                      aria-hidden="true"
                    >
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

                  <h3 className="doctor-profile-card__name">{doc.fullName}</h3>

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
                  </div>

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
        </div>
      </section>

      {/* 4. Why Choose K.S.K Orthocare */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Patient Commitment"
            title="Why Choose K.S.K Orthocare Clinic?"
            lead="Focused on ethical clinical evaluation, verified qualifications, diagnostic continuity, and patient-centred outpatient support."
          />

          <div className="pillars-grid pillars-grid--three">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <article key={pillar.id} className="pillar-card">
                <span className="pillar-card__icon">
                  {renderPillarIcon(pillar.icon)}
                </span>
                <h3 className="pillar-card__title">{pillar.title}</h3>
                <p className="pillar-card__desc">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. YouTube Video Showcase */}
      <YouTubeShowcaseSection />

      {/* 7. Diagnostic Facilities */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="On-Site Diagnostics & Clinical Infrastructure"
            title="Diagnostic Facilities & Rehabilitation Support"
            lead="Integrated outpatient diagnostic investigations — ECG, X-Ray, Blood Test, and Bone Density Scan — alongside rehabilitation suites."
            action={
              <Link to="/services/diagnostic-services" className="btn btn--secondary">
                <span>Diagnostic Services Details</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="diagnostic-highlights-grid" style={{ marginBottom: '2.25rem' }}>
            {DIAGNOSTIC_HIGHLIGHTS.map((item) => (
              <article key={item.id} className="info-card">
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    color: 'var(--color-teal)',
                    fontWeight: 700,
                    fontSize: 'var(--text-sm)',
                    marginBottom: '0.4rem',
                  }}
                >
                  <Activity size={16} aria-hidden="true" />
                  <span>{item.name}</span>
                </div>
                <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                  {item.summary}
                </p>
              </article>
            ))}
          </div>

          <div className="facilities-grid">
            {CLINIC_FACILITIES.slice(0, 3).map((facility) => (
              <article key={facility.id} className="facility-card">
                <div className="facility-card__media">
                  <img
                    src={facility.image}
                    alt={facility.imageAlt}
                    loading="lazy"
                  />
                </div>
                <div className="facility-card__body">
                  <p className="facility-card__eyebrow">{facility.category}</p>
                  <h3 className="facility-card__title">{facility.title}</h3>
                  <p className="facility-card__desc">{facility.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Patient Education / Health Insights */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Patient Education"
            title="Health Insights & Medical Knowledge"
            lead="Read patient-friendly articles across orthopaedic care, rehabilitation, nutrition, and family wellness."
            action={
              <Link to="/blogs" className="btn btn--outline">
                <span>All Health Insights</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="blog-grid">
            {latestBlogs.map((post) => (
                <article key={post.id} className="blog-card">
                  {post.featuredImage && (
                    <Link to={`/blogs/${post.slug}`} className="blog-card__media">
                      <img
                        src={post.featuredImage}
                        alt={post.imageAlt || post.title}
                        loading="lazy"
                      />
                    </Link>
                  )}
                  <div className="blog-card__body">
                    <div className="blog-meta-row">
                      <span className="blog-cat-badge">{post.categoryName}</span>
                    </div>
                    <h3 className="blog-card__title">
                      <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="blog-card__excerpt">{post.excerpt}</p>
                    <div className="blog-card__footer">
                      <span
                        style={{
                          fontSize: 'var(--text-xs)',
                          color: 'var(--color-steel-muted)',
                        }}
                      >
                        {post.readingTimeMinutes} min read
                      </span>
                      <Link
                        to={`/blogs/${post.slug}`}
                        className="role-card__link"
                        style={{ fontWeight: 700, fontSize: 'var(--text-xs)' }}
                      >
                        <span>Read Article</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* 9. Clinic Gallery */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinic Environment"
            title="Inside K.S.K Orthocare Clinic"
            lead="Genuine photographs from our Avadi clinic facilities, consultation suites, and community awareness events."
            action={
              <Link to="/gallery" className="btn btn--outline">
                <span>View Full Gallery</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="gallery-grid">
            {GALLERY_ITEMS.slice(0, 3).map((item) => (
              <article key={item.id} className="gallery-card">
                <div className="gallery-card__img">
                  <img src={item.imageUrl} alt={item.altText} loading="lazy" />
                </div>
                <div className="gallery-card__body">
                  <p className="gallery-card__cat">{item.category}</p>
                  <h3 className="gallery-card__title">{item.title}</h3>
                  <p className="gallery-card__caption">{item.caption}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Contact and Location */}
      <section className="section section--white">
        <div className="container">
          <div className="location-grid">
            <div className="contact-card">
              <div>
                <p className="section-header__eyebrow">
                  Visit K.S.K Orthocare Clinic
                </p>
                <h2
                  style={{
                    fontSize: 'var(--text-2xl)',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  Location, Phone & Directions
                </h2>
                <p style={{ fontSize: 'var(--text-sm)' }}>
                  Reach our Avadi outpatient clinic directly by telephone or
                  schedule a consultation online.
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
                      <Phone size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Clinic Phone</p>
                      <p className="contact-detail__value">
                        <a
                          href={CLINIC_INFO.phoneHref}
                          style={{
                            color: 'var(--color-teal-hover)',
                            fontWeight: 700,
                          }}
                        >
                          {CLINIC_INFO.phoneDisplay}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail">
                    <span className="contact-detail__icon">
                      <Clock size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="contact-detail__label">Opening Hours</p>
                      <p className="contact-detail__value">
                        {CLINIC_INFO.openingHoursNotice}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <a href={CLINIC_INFO.phoneHref} className="btn btn--primary">
                  <Phone size={15} aria-hidden="true" />
                  <span>Call {CLINIC_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={CLINIC_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--navy"
                >
                  <Navigation size={15} aria-hidden="true" />
                  <span>Google Maps Directions</span>
                </a>
                <Link to="/contact" className="btn btn--outline">
                  <span>Full Contact Page</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="location-visual">
              <div className="location-visual__grid-bg" aria-hidden="true" />
              <div className="location-visual__content">
                <span className="location-pin-badge">
                  <MapPin size={13} aria-hidden="true" />
                  <span>Avadi • Chennai 600054</span>
                </span>
                <h3>Alpha towers, TNHB Mig V Block</h3>
                <p>
                  {CLINIC_INFO.fullAddress}. Serving patients and families across
                  Avadi and neighbouring West Chennai localities.
                </p>

                <ClinicMapCard />
              </div>

              <div className="location-landmarks">
                <div>
                  <p className="location-landmark__label">Building</p>
                  <p className="location-landmark__val">
                    Alpha towers, 3, block 4
                  </p>
                </div>
                <div>
                  <p className="location-landmark__label">Neighbourhood</p>
                  <p className="location-landmark__val">TNHB Mig V Block</p>
                </div>
                <div>
                  <p className="location-landmark__label">City & State</p>
                  <p className="location-landmark__val">
                    Avadi, Chennai, Tamil Nadu
                  </p>
                </div>
                <div>
                  <p className="location-landmark__label">Phone</p>
                  <p className="location-landmark__val">
                    {CLINIC_INFO.phoneDisplay}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <VerifiedNotice
              title="Verified Information Standard"
              message={CLINIC_INFO.verifiedFeedbackNotice}
            />
          </div>
        </div>
      </section>
    </>
  );
}
