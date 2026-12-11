import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';

export function NotFoundPage() {
  return (
    <>
      <PageHero
        title="Page Not Found"
        subtitle="The requested page could not be found on the K.S.K Orthocare Clinic portal."
        breadcrumbs={[{ label: '404' }]}
      />
      <section className="section section--alabaster">
        <div className="container">
          <div className="card" style={{ maxWidth: '560px' }}>
            <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.625rem' }}>
              Return to K.S.K Orthocare Clinic
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
              You can return to our homepage or browse all medical services at
              K.S.K Orthocare Clinic.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn--primary">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Go to Homepage</span>
              </Link>
              <Link to="/services" className="btn btn--outline">
                <span>View Medical Services</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
