import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { getRelatedDepartments } from '../data/departments';
import { CLINICAL_SERVICES } from '../data/services';

export function ServicesPage() {
  return (
    <>
      <PageHero
        title="Clinical Services"
        subtitle="Integrated outpatient care pathways spanning orthopaedic assessment, physiotherapy rehabilitation, family medicine, and chronic disease support."
        breadcrumbs={[{ label: 'Services' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="Care Pathways"
            title="Coordinated Outpatient Healthcare Services"
            lead="Each service group brings together relevant medical departments so patients receive coherent diagnosis, treatment guidance, and follow-up support."
          />

          <div className="services-grid">
            {CLINICAL_SERVICES.map((service) => {
              const linkedDepts = getRelatedDepartments(service.linkedDepartmentSlugs);
              return (
                <article key={service.id} className="service-card">
                  <p className="service-card__sub">{service.subtitle}</p>
                  <h2 className="service-card__title">{service.title}</h2>
                  <p className="service-card__desc">{service.description}</p>

                  <ul
                    className="feature-list"
                    style={{ marginTop: 0, marginBottom: '1.25rem', gap: '0.6rem' }}
                  >
                    {service.includedServices.map((item) => (
                      <li key={item} className="feature-list__item">
                        <CheckCircle2 size={16} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="service-card__tags">
                    {linkedDepts.map((dept) => (
                      <Link
                        key={dept.id}
                        to={`/departments/${dept.slug}`}
                        className="service-dept-chip"
                      >
                        <span>{dept.name}</span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ maxWidth: '640px' }}>
            <p className="section-header__eyebrow">Need Guidance?</p>
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.5rem' }}>
              Not sure which department fits your concern?
            </h2>
            <p style={{ fontSize: 'var(--text-sm)' }}>
              Our General Physician unit or JB Estate reception desk can help guide
              you to the right specialist department during your clinic visit.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
            <Link to="/departments/general-physician" className="btn btn--navy">
              General Physician Care
            </Link>
            <Link to="/contact" className="btn btn--primary">
              Contact Clinic
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
