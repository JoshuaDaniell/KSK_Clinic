import {
  ArrowRight,
  ExternalLink,
  Facebook,
  Instagram,
  MapPin,
  Phone,
  Youtube,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CLINIC_INFO } from '../data/clinic';
import { OFFICIAL_SOCIAL_CHANNELS } from '../data/youtube';
import { ClinicLogo } from './ClinicLogo';

const FOOTER_QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Medical Services', to: '/services' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Health Insights', to: '/blogs' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

const FOOTER_FEATURED_SERVICES = [
  { label: 'Fracture Care', to: '/services/fracture-care' },
  { label: 'Joint Pain Treatment', to: '/services/joint-pain-treatment' },
  { label: 'Sports Injuries', to: '/services/sports-injuries' },
  {
    label: 'Physiotherapy & Rehabilitation',
    to: '/services/physiotherapy-rehabilitation',
  },
  { label: 'Spine Surgery', to: '/services/spine-surgery' },
  { label: 'Hip & Knee Replacement', to: '/services/hip-knee-replacement' },
  { label: 'General Medicine', to: '/services/general-medicine' },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer__main">
        {/* COLUMN 1 – CLINIC IDENTITY */}
        <div>
          <Link to="/" aria-label="K.S.K Orthocare Clinic Home">
            <ClinicLogo variant="light" size="lg" />
          </Link>
          <p className="footer__about-text">
            K.S.K Orthocare Clinic delivers dedicated orthopaedic care, fracture
            and joint management, diagnostic support, physiotherapy, and outpatient
            medical services for patients and families in Avadi, Chennai.
          </p>
        </div>

        {/* COLUMN 2 – QUICK LINKS */}
        <div>
          <h3 className="footer__heading">Quick Links</h3>
          <ul className="footer__links">
            {FOOTER_QUICK_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* COLUMN 3 – OUR SERVICES */}
        <div>
          <h3 className="footer__heading">Our Services</h3>
          <ul className="footer__links">
            {FOOTER_FEATURED_SERVICES.map((svc) => (
              <li key={svc.to}>
                <Link to={svc.to} className="footer__link">
                  {svc.label}
                </Link>
              </li>
            ))}
            <li style={{ marginTop: '0.25rem' }}>
              <Link
                to="/services"
                className="footer__link footer__link--highlight"
              >
                <span>View All Services</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>

        {/* COLUMN 4 – CONNECT WITH US */}
        <div>
          <h3 className="footer__heading">Connect With Us</h3>

          <div className="footer__social-cards">
            <a
              href={OFFICIAL_SOCIAL_CHANNELS.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-card"
              aria-label="YouTube — Watch Our Healthcare Videos"
            >
              <span className="footer__social-card-icon footer__social-card-icon--yt">
                <Youtube size={18} aria-hidden="true" />
              </span>
              <span className="footer__social-card-text">
                <strong>YouTube</strong>
                <span>{OFFICIAL_SOCIAL_CHANNELS.youtube.ctaLabel}</span>
              </span>
              <ExternalLink size={13} aria-hidden="true" className="footer__social-card-ext" />
            </a>

            <a
              href={OFFICIAL_SOCIAL_CHANNELS.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-card"
              aria-label="Instagram — Follow Our Clinic"
            >
              <span className="footer__social-card-icon footer__social-card-icon--ig">
                <Instagram size={18} aria-hidden="true" />
              </span>
              <span className="footer__social-card-text">
                <strong>Instagram</strong>
                <span>{OFFICIAL_SOCIAL_CHANNELS.instagram.ctaLabel}</span>
              </span>
              <ExternalLink size={13} aria-hidden="true" className="footer__social-card-ext" />
            </a>

            <a
              href={OFFICIAL_SOCIAL_CHANNELS.facebook.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-card"
              aria-label="Facebook — Watch Clinic Updates"
            >
              <span className="footer__social-card-icon footer__social-card-icon--fb">
                <Facebook size={18} aria-hidden="true" />
              </span>
              <span className="footer__social-card-text">
                <strong>Facebook</strong>
                <span>{OFFICIAL_SOCIAL_CHANNELS.facebook.ctaLabel}</span>
              </span>
              <ExternalLink size={13} aria-hidden="true" className="footer__social-card-ext" />
            </a>
          </div>

          <div className="footer__contact-list" style={{ marginTop: '1.1rem' }}>
            <div className="footer__contact-item">
              <Phone size={16} aria-hidden="true" />
              <div>
                <strong>Clinic Telephone</strong>
                <div>
                  <a
                    href={CLINIC_INFO.phoneHref}
                    style={{ color: '#FFFFFF', fontWeight: 600 }}
                  >
                    {CLINIC_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="footer__contact-item">
              <MapPin size={16} aria-hidden="true" />
              <div>
                <strong>Clinic Address</strong>
                <div>{CLINIC_INFO.addressLine1}</div>
                <div>{CLINIC_INFO.addressLine2}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>{CLINIC_INFO.copyright}</span>
          <div className="footer__bottom-links">
            <Link to="/facilities">Facilities</Link>
            <Link to="/patient-information">Patient Information</Link>
            <Link to="/book-appointment">Book Appointment</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
