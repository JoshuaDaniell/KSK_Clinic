import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnalyticsTracker } from './AnalyticsTracker';
import { ClinicalHighlightBanner } from './ClinicalHighlightBanner';
import { Footer } from './Footer';
import { Header } from './Header';
import { ScrollToTop } from './ScrollToTop';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <AnalyticsTracker />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <ClinicalHighlightBanner />
      <main id="main-content" key={pathname} className="page-transition" style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
