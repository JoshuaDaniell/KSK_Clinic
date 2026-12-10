import {
  Building2,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  MapPin,
  Youtube,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CLINIC_INFO } from '../data/clinic';
import { DEPARTMENTS } from '../data/departments';
import { ClinicLogo } from './ClinicLogo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer__main">
        <div>
          <Link to="/" aria-label="K.S.K Orthocare Clinic Home">
            <ClinicLogo variant="light" size="lg" />
          </Link>
          <p className="footer__about-text">
            K.S.K Orthocare Clinic is a dedicated orthopaedic and multispeciality
            outpatient healthcare centre serving families in Avadi and West Chennai
            across 14 integrated clinical departments.
          </p>

          <div className="footer__social" aria-label="Clinic social channels">
            <Link
              to="/contact"
              className="footer__social-link"
              aria-label="Facebook channel (placeholder)"
              title="Clinic Facebook Channel"
            >
              <Facebook size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="footer__social-link"
              aria-label="Instagram channel (placeholder)"
              title="Clinic Instagram Channel"
            >
              <Instagram size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="footer__social-link"
              aria-label="LinkedIn channel (placeholder)"
              title="Clinic LinkedIn Channel"
            >
              <Linkedin size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="footer__social-link"
              aria-label="YouTube channel (placeholder)"
              title="Clinic YouTube Channel"
            >
              <Youtube size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div>
          <h3 className="footer__heading">Explore & Resources</h3>
          <ul className="footer__links">
            <li>
              <Link to="/" className="footer__link">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="footer__link">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/doctors" className="footer__link">
                Doctors
              </Link>
            </li>
            <li>
              <Link to="/services" className="footer__link">
                Clinical Services
              </Link>
            </li>
            <li>
              <Link to="/blogs" className="footer__link">
                Health Insights (Blog)
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="footer__link">
                Clinic Photo Gallery
              </Link>
            </li>
            <li>
              <Link to="/facilities" className="footer__link">
                Clinic Facilities
              </Link>
            </li>
            <li>
              <Link to="/patient-information" className="footer__link">
                Patient Information
              </Link>
            </li>
            <li>
              <Link to="/book-appointment" className="footer__link">
                Book Appointment
              </Link>
            </li>
            <li>
              <Link to="/admin" className="footer__link">
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="footer__heading">Medical Departments</h3>
          <ul className="footer__links footer__links--two-col">
            {DEPARTMENTS.map((dept) => (
              <li key={dept.id}>
                <Link
                  to={`/departments/${dept.slug}`}
                  className="footer__link"
                >
                  {dept.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer__heading">Clinic Location & Contact</h3>
          <div className="footer__contact-list">
            <div className="footer__contact-item">
              <MapPin size={17} aria-hidden="true" />
              <div>
                <strong>{CLINIC_INFO.name}</strong>
                <div>{CLINIC_INFO.addressLine1}</div>
                <div>{CLINIC_INFO.addressLine2}</div>
              </div>
            </div>

            <div className="footer__contact-item">
              <Building2 size={17} aria-hidden="true" />
              <div>
                <strong>Outpatient Reception</strong>
                <div>
                  In-person registration and department guidance available at the
                  JB Estate front desk.
                </div>
              </div>
            </div>

            <div className="footer__contact-item">
              <Clock size={17} aria-hidden="true" />
              <div>
                <strong>Consultation Schedules</strong>
                <div>
                  Administrator-configured timings visible in our online booking
                  calendar and at clinic reception.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>{CLINIC_INFO.copyright}</span>
          <div className="footer__bottom-links">
            <Link to="/blogs">Health Insights</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
