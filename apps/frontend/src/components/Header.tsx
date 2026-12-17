import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  ChevronDown,
  Facebook,
  Instagram,
  MapPin,
  Menu,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CLINIC_INFO } from '../data/clinic';
import { OFFICIAL_SERVICES } from '../data/services';
import { OFFICIAL_SOCIAL_CHANNELS } from '../data/youtube';
import { ClinicLogo } from './ClinicLogo';
import { ServiceIcon } from './ServiceIcon';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setServiceDropdownOpen(false);
    setMobileServicesExpanded(false);
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link${isActive ? ' is-active' : ''}`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `mobile-drawer__link${isActive ? ' is-active' : ''}`;

  const isServiceRoute = location.pathname.startsWith('/services');
  const isDoctorRoute = location.pathname.startsWith('/doctors');
  const isBlogRoute = location.pathname.startsWith('/blogs');

  return (
    <header className="site-header">
      <div className="top-bar">
        <div className="container top-bar__inner">
          <div className="top-bar__location">
            <a
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="top-bar__addr"
              title="Open in Google Maps"
            >
              <MapPin size={14} aria-hidden="true" />
              <span>{CLINIC_INFO.fullAddress}</span>
            </a>
            <span className="top-bar__divider" aria-hidden="true">
              |
            </span>
            <a href={CLINIC_INFO.phoneHref} className="top-bar__phone">
              <Phone size={13} aria-hidden="true" />
              <span>{CLINIC_INFO.phoneDisplay}</span>
            </a>
          </div>

          <div className="top-bar__actions">
            <div className="header-social-links" aria-label="Official clinic social media">
              <a
                href={OFFICIAL_SOCIAL_CHANNELS.youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                className="header-social-link header-social-link--yt"
                aria-label="YouTube — Watch Healthcare Videos"
                title="YouTube"
              >
                <Youtube size={15} aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_SOCIAL_CHANNELS.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="header-social-link header-social-link--ig"
                aria-label="Instagram — Follow Our Clinic"
                title="Instagram"
              >
                <Instagram size={15} aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_SOCIAL_CHANNELS.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                className="header-social-link header-social-link--fb"
                aria-label="Facebook — Watch Clinic Updates"
                title="Facebook"
              >
                <Facebook size={15} aria-hidden="true" />
              </a>
            </div>

            <Link to="/book-appointment" className="nav-cta top-bar__cta">
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="container navbar__inner">
          <Link to="/" aria-label="K.S.K Orthocare Clinic Home">
            <ClinicLogo variant="light" />
          </Link>

          <nav className="nav-desktop" aria-label="Primary navigation">
            <div className="nav-item">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
            </div>

            <div className="nav-item">
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            </div>

            <div className="nav-item">
              <NavLink to="/achievements" className={navLinkClass}>
                Achievements
              </NavLink>
            </div>

            <div
              className="nav-item nav-item--has-dropdown"
              onMouseEnter={() => setServiceDropdownOpen(true)}
              onMouseLeave={() => setServiceDropdownOpen(false)}
            >
              <Link
                to="/services"
                className={`nav-link${isServiceRoute ? ' is-active' : ''}`}
                aria-expanded={serviceDropdownOpen}
              >
                <span>Medical Services</span>
                <ChevronDown size={14} aria-hidden="true" />
              </Link>

              <div
                className={`nav-dropdown${serviceDropdownOpen ? ' is-open' : ''}`}
                role="region"
                aria-label="Official Medical Services"
              >
                <div className="nav-dropdown__header">
                  <span className="nav-dropdown__title">
                    Medical Services ({OFFICIAL_SERVICES.length})
                  </span>
                  <Link to="/services" className="nav-dropdown__all">
                    <span>View All Services</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                <div className="nav-dropdown__grid">
                  {OFFICIAL_SERVICES.map((service) => (
                    <Link
                      key={service.slug}
                      to={`/services/${service.slug}`}
                      className="nav-dropdown__link"
                    >
                      <ServiceIcon slug={service.slug} size={15} />
                      <span>{service.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="nav-item">
              <Link
                to="/doctors"
                className={`nav-link${isDoctorRoute ? ' is-active' : ''}`}
              >
                Doctors
              </Link>
            </div>

            <div className="nav-item">
              <Link
                to="/blogs"
                className={`nav-link${isBlogRoute ? ' is-active' : ''}`}
              >
                Health Insights
              </Link>
            </div>

            <div className="nav-item">
              <NavLink to="/gallery" className={navLinkClass}>
                Gallery
              </NavLink>
            </div>

            <div className="nav-item">
              <NavLink to="/contact" className={navLinkClass}>
                Contact
              </NavLink>
            </div>
          </nav>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav
          id="mobile-navigation"
          className={`mobile-drawer${mobileOpen ? ' is-open' : ''}`}
          aria-label="Mobile navigation"
        >
          <div className="container">
            <div className="mobile-drawer__list">
              <NavLink to="/" end className={mobileLinkClass}>
                Home
              </NavLink>
              <NavLink to="/about" className={mobileLinkClass}>
                About Us
              </NavLink>
              <NavLink to="/achievements" className={mobileLinkClass}>
                Achievements
              </NavLink>
              <div className="mobile-services-group">
                <div className="mobile-services-row">
                  <NavLink to="/services" className={mobileLinkClass} style={{ flex: 1 }}>
                    Medical Services
                  </NavLink>
                  <button
                    type="button"
                    className="mobile-services-toggle"
                    aria-expanded={mobileServicesExpanded}
                    aria-label="Toggle Medical Services links"
                    onClick={() => setMobileServicesExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={16}
                      style={{
                        transform: mobileServicesExpanded ? 'rotate(180deg)' : 'none',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>
                </div>
                {mobileServicesExpanded && (
                  <div className="mobile-services-sublist">
                    {OFFICIAL_SERVICES.map((service) => (
                      <Link
                        key={service.slug}
                        to={`/services/${service.slug}`}
                        className="mobile-services-sublink"
                      >
                        <ServiceIcon slug={service.slug} size={14} />
                        <span>{service.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <NavLink to="/doctors" className={mobileLinkClass}>
                Doctors
              </NavLink>
              <NavLink to="/blogs" className={mobileLinkClass}>
                Health Insights
              </NavLink>
              <NavLink to="/gallery" className={mobileLinkClass}>
                Gallery
              </NavLink>
              <NavLink to="/contact" className={mobileLinkClass}>
                Contact
              </NavLink>
              <div className="mobile-drawer__social" aria-label="Official clinic social media">
                <a
                  href={OFFICIAL_SOCIAL_CHANNELS.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-drawer__social-link"
                >
                  <Facebook size={15} aria-hidden="true" />
                  <span>Facebook</span>
                </a>
                <a
                  href={OFFICIAL_SOCIAL_CHANNELS.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-drawer__social-link"
                >
                  <Instagram size={15} aria-hidden="true" />
                  <span>Instagram</span>
                </a>
                <a
                  href={OFFICIAL_SOCIAL_CHANNELS.youtube.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-drawer__social-link"
                >
                  <Youtube size={15} aria-hidden="true" />
                  <span>YouTube</span>
                </a>
              </div>
              <div className="mobile-drawer__divider" />
              <NavLink to="/facilities" className={mobileLinkClass}>
                Facilities
              </NavLink>
              <NavLink to="/patient-information" className={mobileLinkClass}>
                Patient Information
              </NavLink>
            </div>

            <Link to="/book-appointment" className="nav-cta mobile-drawer__cta">
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </nav>
      </header>
  );
}
