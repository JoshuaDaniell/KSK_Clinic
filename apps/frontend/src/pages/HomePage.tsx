import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Layers,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DepartmentCard } from '../components/DepartmentCard';
import { DepartmentIcon } from '../components/DepartmentIcon';
import { SectionHeader } from '../components/SectionHeader';
import { VerifiedNotice } from '../components/VerifiedNotice';
import { SAMPLE_BLOG_POSTS } from '../data/blogs';
import {
  CLINIC_FACILITIES,
  CLINIC_INFO,
  FEEDBACK_STANDARDS,
  WHY_CHOOSE_PILLARS,
} from '../data/clinic';
import { DEPARTMENTS, type Department } from '../data/departments';
import { GALLERY_ITEMS } from '../data/gallery';

const CATEGORY_FILTERS: Array<'All' | Department['category']> = [
  'All',
  'Orthopaedic & Rehab',
  'Primary & Family Care',
  'Medical & Surgical Specialties',
  'Preventive & Lifestyle Care',
];

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | Department['category']>('All');
  const prefersReducedMotion = useReducedMotion();

  const visibleDepartments =
    selectedCategory === 'All'
      ? DEPARTMENTS
      : DEPARTMENTS.filter((dept) => dept.category === selectedCategory);

  const featuredRoles = DEPARTMENTS.filter((dept) =>
    [
      'orthopedics',
      'physiotherapy',
      'general-physician',
      'pediatrics',
      'gynecology',
      'cardiology',
    ].includes(dept.slug)
  );

  const renderPillarIcon = (icon: 'shield' | 'layers' | 'activity' | 'mapPin') => {
    switch (icon) {
      case 'activity':
        return <Activity size={20} aria-hidden="true" />;
      case 'layers':
        return <Layers size={20} aria-hidden="true" />;
      case 'shield':
        return <ShieldCheck size={20} aria-hidden="true" />;
      case 'mapPin':
        return <MapPin size={20} aria-hidden="true" />;
    }
  };

  return (
    <>
      {/* 1. Premium Animated Hero Section */}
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
              Your Health, Our Priority.{' '}
              <span className="hero__title-accent">Care You Can Trust.</span>
            </h1>

            <p className="hero__subtitle">
              Comprehensive multispeciality healthcare delivered with expertise,
              compassion and a commitment to your well-being.
            </p>

            <div className="hero__actions">
              <Link to="/departments" className="btn btn--primary">
                <span>Explore Our Departments</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn--outline">
                <PhoneCall size={16} aria-hidden="true" />
                <span>Contact Our Clinic</span>
              </Link>
              <Link to="/book-appointment" className="btn btn--navy">
                <CalendarPlus size={16} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>

            <div className="hero__metrics">
              <div>
                <div className="hero__metric-value">14</div>
                <div className="hero__metric-label">Integrated Medical Departments</div>
              </div>
              <div>
                <div className="hero__metric-value">Orthopaedics</div>
                <div className="hero__metric-label">Move Free. Live Full.</div>
              </div>
              <div>
                <div className="hero__metric-value">JB Estate</div>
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
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -6, 0] }
              }
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <img
                src="/images/ksk-logo.png"
                alt="K.S.K Orthocare Clinic Crest"
                width={38}
                height={38}
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'contain' }}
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
                <div style={{ fontSize: '0.6875rem', color: 'var(--color-teal-hover)', fontWeight: 600 }}>
                  Orthopaedic & Multispeciality Care
                </div>
              </div>
            </motion.div>

            <div className="hero__photo-frame">
              <img
                src="/images/clinic/hero-orthopaedic-surgeon.jpg"
                alt="Orthopaedic specialist in white clinical coat with spine and shoulder anatomical models at K.S.K Orthocare Clinic"
              />
            </div>

            <div className="hero__caption-card">
              <div>
                <p className="hero__caption-title">
                  Patient-Centred Outpatient Consultation
                </p>
                <p className="hero__caption-sub">
                  14 clinical specialties, digital X-ray imaging, and guided rehabilitation under one roof.
                </p>
              </div>
              <Link
                to="/facilities"
                className="btn btn--primary"
                style={{ padding: '0.5rem 0.875rem', fontSize: '0.75rem' }}
              >
                Our Facilities
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. 14-Department Overview */}
      <section className="section section--alabaster" id="departments">
        <div className="container">
          <SectionHeader
            eyebrow="14 Medical Departments"
            title="Integrated Multispeciality Outpatient Care"
            lead="From dedicated orthopaedic and physiotherapy care to primary family medicine, pediatrics, cardiology, and clinical nutrition—explore each department’s clinical scope."
            action={
              <Link to="/departments" className="btn btn--outline">
                <span>All 14 Departments</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div
            className="dept-filter-bar"
            role="tablist"
            aria-label="Filter departments by care category"
          >
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`filter-pill${selectedCategory === cat ? ' is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'All' ? 'All 14 Departments' : cat}
              </button>
            ))}
          </div>

          <div className="dept-grid">
            {visibleDepartments.map((department) => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Orthopaedic Care Section */}
      <section className="section section--white">
        <div className="container split-grid">
          <div>
            <SectionHeader
              eyebrow="Flagship Clinical Focus"
              title="Structured Orthopaedic & Musculoskeletal Care"
              lead="Orthopaedic care forms the clinical cornerstone of K.S.K Orthocare Clinic—pairing precise musculoskeletal evaluation with guided in-house physiotherapy so patients regain mobility safely."
            />

            <ul className="feature-list">
              <li className="feature-list__item">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  Evaluation and immobilization support for fractures, sprains, and
                  acute soft-tissue injuries.
                </span>
              </li>
              <li className="feature-list__item">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  Long-term joint preservation and osteoarthritis care for knee, hip,
                  shoulder, and ankle conditions.
                </span>
              </li>
              <li className="feature-list__item">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  Cervical and lumbar spine management integrated directly with
                  physiotherapy posture rehabilitation.
                </span>
              </li>
              <li className="feature-list__item">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  In-house X-ray imaging and orthopaedic bracing support for prompt
                  care continuity.
                </span>
              </li>
            </ul>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
              <Link to="/departments/orthopedics" className="btn btn--navy">
                <span>Explore Orthopedics</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/departments/physiotherapy" className="btn btn--outline">
                <span>Physiotherapy & Rehab</span>
              </Link>
            </div>
          </div>

          <div className="split-grid__media">
            <div className="media-frame" style={{ aspectRatio: '4 / 3' }}>
              <img
                src="/images/clinic/clinic-xray-suite.jpg"
                alt="In-house radiography and X-ray imaging unit at K.S.K Orthocare Clinic"
                loading="lazy"
              />
            </div>
            <div className="highlight-panel">
              <strong style={{ color: 'var(--color-navy)', fontSize: 'var(--text-sm)' }}>
                Continuity from Diagnosis to Mobility
              </strong>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.35rem' }}>
                Patients moving from fracture stabilization or joint evaluation to
                rehabilitation benefit from direct communication between our
                Orthopedics, X-ray, and Physiotherapy units.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Doctor Profile / Clinical Team Section */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Leadership"
            title="Multidisciplinary Specialist Roles"
            lead="Care at K.S.K Orthocare Clinic is organized around dedicated clinical departments, enabling patients in Avadi to consult across specialties in one coordinated clinic."
            action={
              <Link to="/doctors" className="btn btn--outline">
                <span>View Clinical Team Directory</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div style={{ marginBottom: '1.75rem' }}>
            <VerifiedNotice
              title="Verified Clinician Credentials & Timings Policy"
              message={CLINIC_INFO.verifiedDoctorNotice}
            />
          </div>

          <div className="team-grid">
            {featuredRoles.map((dept) => (
              <article key={dept.id} className="role-card">
                <div>
                  <div className="role-card__header">
                    <span className="role-card__avatar">
                      <DepartmentIcon icon={dept.icon} size={22} />
                    </span>
                    <div>
                      <p className="role-card__dept">{dept.name}</p>
                      <h3 className="role-card__title">
                        Specialist Consultant Role
                      </h3>
                    </div>
                  </div>
                  <p className="role-card__desc">{dept.tagline}</p>
                </div>

                <div className="role-card__footer">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UserCheck size={14} aria-hidden="true" />
                    <span>Schedule via Reception</span>
                  </span>
                  <Link
                    to={`/book-appointment?department=${encodeURIComponent(dept.slug)}`}
                    className="role-card__link"
                  >
                    <span>Book</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Clinic Facilities Section */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Infrastructure"
            title="Purpose-Built Outpatient Facilities"
            lead="Clean, accessible consultation suites, radiography diagnostics, observation ward, and clinic spaces designed around safety and mobility comfort."
            action={
              <Link to="/facilities" className="btn btn--outline">
                <span>Explore All Facilities</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="facilities-grid">
            {CLINIC_FACILITIES.map((facility) => (
              <article key={facility.id} className="facility-card">
                <div className="facility-card__media">
                  <img
                    src={facility.image}
                    alt={facility.imageAlt}
                    loading="lazy"
                  />
                </div>
                <div className="facility-card__body">
                  <p className="facility-card__tag">{facility.category}</p>
                  <h3 className="facility-card__title">{facility.title}</h3>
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

      {/* 6. Why Choose K.S.K Orthocare? */}
      <section className="section section--navy">
        <div className="container">
          <SectionHeader
            eyebrow="Clinical Standards"
            title="Why Choose K.S.K Orthocare Clinic?"
            lead="Built on disciplined clinical governance, accessible family care, and thoughtful patient coordination for the Avadi community."
          />

          <div className="pillars-grid">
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

      {/* 7. Health Insights Preview */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Health Insights"
            title="Medical Knowledge & Preventive Guidance"
            lead="Read patient-friendly articles across orthopaedic care, rehabilitation, nutrition, and family health."
            action={
              <Link to="/blogs" className="btn btn--outline">
                <span>All Health Insights</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="blog-grid">
            {[SAMPLE_BLOG_POSTS[0], SAMPLE_BLOG_POSTS[24], SAMPLE_BLOG_POSTS[21]]
              .filter(Boolean)
              .map((post) => (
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
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel-muted)' }}>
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

      {/* 8. Clinic Photography / Gallery Preview */}
      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Clinic Environment"
            title="Inside K.S.K Orthocare Clinic"
            lead="Genuine photographs from our Avadi clinic facilities, consultation suites, and community initiatives."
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

      {/* 9. Patient Feedback Section (Verified Content Only) */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Patient Trust & Transparency"
            title="Patient Feedback & Quality Assurance"
            lead="We uphold strict clinical transparency in how patient experiences are collected, verified, and reviewed."
          />

          <VerifiedNotice
            title="Verified Feedback Policy"
            message={CLINIC_INFO.verifiedFeedbackNotice}
          />

          <div className="feedback-grid">
            {FEEDBACK_STANDARDS.map((standard) => (
              <article key={standard.title} className="card">
                <h3
                  style={{
                    fontSize: 'var(--text-base)',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  {standard.title}
                </h3>
                <p style={{ fontSize: 'var(--text-sm)' }}>{standard.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Location & Contact Section */}
      <section className="section section--alabaster">
        <div className="container location-grid">
          <div className="contact-card">
            <div>
              <p className="section-header__eyebrow">Visit K.S.K Orthocare Clinic</p>
              <h2
                style={{
                  fontSize: 'var(--text-2xl)',
                  fontWeight: 700,
                  marginBottom: '0.5rem',
                }}
              >
                Accessible Outpatient Care in Avadi
              </h2>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                Visit our JB Estate clinic desk for specialist guidance, department
                orientation, and outpatient registration support.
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
                    <Building2 size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="contact-detail__label">Reception & Inquiries</p>
                    <p className="contact-detail__value">
                      {CLINIC_INFO.receptionNotice}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
              <Link to="/book-appointment" className="btn btn--primary">
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <Link to="/contact" className="btn btn--outline">
                <span>Location & Directions</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="location-visual">
            <div className="location-visual__grid-bg" aria-hidden="true" />
            <div className="location-visual__content">
              <span className="location-pin-badge">
                <MapPin size={13} aria-hidden="true" />
                <span>Avadi • Chennai – 600054</span>
              </span>
              <h3>12, 1st Main Road, JB Estate</h3>
              <p>
                Conveniently positioned within JB Estate, Avadi, providing calm
                outpatient access for local residents, senior citizens, and
                families across West Chennai.
              </p>
            </div>

            <div className="location-landmarks">
              <div>
                <p className="location-landmark__label">Locality</p>
                <p className="location-landmark__val">JB Estate, Avadi</p>
              </div>
              <div>
                <p className="location-landmark__label">Postal Code</p>
                <p className="location-landmark__val">Chennai – 600054</p>
              </div>
              <div>
                <p className="location-landmark__label">Care Model</p>
                <p className="location-landmark__val">14 Outpatient Specialties</p>
              </div>
              <div>
                <p className="location-landmark__label">Flagship Unit</p>
                <p className="location-landmark__val">Orthopedics & Rehab</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
