import { useEffect, useState } from 'react';
import { ArrowRight, CalendarPlus, ChevronDown, MapPin, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CLINIC_INFO } from '../data/clinic';
import { DEPARTMENTS } from '../data/departments';
import { ClinicLogo } from './ClinicLogo';
import { DepartmentIcon } from './DepartmentIcon';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setDeptDropdownOpen(false);
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link${isActive ? ' is-active' : ''}`;

  const topBarLinkClass = ({ isActive }: { isActive: boolean }) =>
    `top-bar__link${isActive ? ' is-active' : ''}`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `mobile-drawer__link${isActive ? ' is-active' : ''}`;

  const isDepartmentRoute = location.pathname.startsWith('/departments');
  const isBlogRoute = location.pathname.startsWith('/blogs');

  return (
    <>
      <div className="top-bar">
        <div className="container top-bar__inner">
          <div className="top-bar__location">
            <MapPin size={14} aria-hidden="true" />
            <span>{CLINIC_INFO.fullAddress}</span>
          </div>

          <nav className="top-bar__links" aria-label="Clinic utility links">
            <NavLink to="/facilities" className={topBarLinkClass}>
              Facilities
            </NavLink>
            <NavLink to="/patient-information" className={topBarLinkClass}>
              Patient Information
            </NavLink>
            <NavLink to="/admin" className={topBarLinkClass}>
              Admin Portal
            </NavLink>
          </nav>
        </div>
      </div>

      <header className="site-header">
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

            <div
              className="nav-item nav-item--has-dropdown"
              onMouseEnter={() => setDeptDropdownOpen(true)}
              onMouseLeave={() => setDeptDropdownOpen(false)}
            >
              <Link
                to="/departments"
                className={`nav-link${isDepartmentRoute ? ' is-active' : ''}`}
                aria-expanded={deptDropdownOpen}
              >
                <span>Departments</span>
                <ChevronDown size={14} aria-hidden="true" />
              </Link>

              <div
                className={`nav-dropdown${deptDropdownOpen ? ' is-open' : ''}`}
                role="region"
                aria-label="14 Medical Departments"
              >
                <div className="nav-dropdown__header">
                  <span className="nav-dropdown__title">
                    14 Multispeciality Departments
                  </span>
                  <Link to="/departments" className="nav-dropdown__all">
                    <span>View All Departments</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                <div className="nav-dropdown__grid">
                  {DEPARTMENTS.map((dept) => (
                    <Link
                      key={dept.id}
                      to={`/departments/${dept.slug}`}
                      className="nav-dropdown__link"
                    >
                      <DepartmentIcon icon={dept.icon} size={15} />
                      <span>{dept.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="nav-item">
              <NavLink to="/doctors" className={navLinkClass}>
                Doctors
              </NavLink>
            </div>

            <div className="nav-item">
              <NavLink to="/services" className={navLinkClass}>
                Services
              </NavLink>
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

          <div className="nav-actions">
            <Link to="/book-appointment" className="nav-cta">
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>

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
              <NavLink to="/departments" className={mobileLinkClass}>
                Departments (14 Specialties)
              </NavLink>
              <NavLink to="/doctors" className={mobileLinkClass}>
                Doctors
              </NavLink>
              <NavLink to="/services" className={mobileLinkClass}>
                Services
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
              <div className="mobile-drawer__divider" />
              <NavLink to="/facilities" className={mobileLinkClass}>
                Facilities
              </NavLink>
              <NavLink to="/patient-information" className={mobileLinkClass}>
                Patient Information
              </NavLink>
              <NavLink to="/admin" className={mobileLinkClass}>
                Admin Portal
              </NavLink>
            </div>

            <Link to="/book-appointment" className="nav-cta mobile-drawer__cta">
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
