import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { AdminPage } from './pages/AdminPage';
import { AppointmentSuccessPage } from './pages/AppointmentSuccessPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogsPage } from './pages/BlogsPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ContactPage } from './pages/ContactPage';
import { DoctorDetailPage } from './pages/DoctorDetailPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PatientInfoPage } from './pages/PatientInfoPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';

const LEGACY_DEPT_TO_SERVICE: Record<string, string> = {
  orthopedics: '/services/fracture-care',
  physiotherapy: '/services/physiotherapy-rehabilitation',
  'general-physician': '/services/general-medicine',
  pediatrics: '/services/pediatric-care',
};

function LegacyDepartmentRedirect() {
  const { slug } = useParams<{ slug: string }>();
  const target = (slug && LEGACY_DEPT_TO_SERVICE[slug]) || '/services';
  return <Navigate to={target} replace />;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/departments" element={<Navigate to="/services" replace />} />
            <Route
              path="/departments/:slug"
              element={<LegacyDepartmentRedirect />}
            />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/doctors/:slug" element={<DoctorDetailPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route
              path="/services/rheumatoid-arthritis-management"
              element={<Navigate to="/services/rheumatoid-arthritis" replace />}
            />
            <Route path="/services/:slug" element={<ServiceDetailPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/patient-information" element={<PatientInfoPage />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/blogs/:slug" element={<BlogDetailPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/book-appointment" element={<BookAppointmentPage />} />
            <Route
              path="/appointment-success/:referenceId"
              element={<AppointmentSuccessPage />}
            />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
