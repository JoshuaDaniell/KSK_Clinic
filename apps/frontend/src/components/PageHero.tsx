import { useId } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeroProps {
  title: string;
  subtitle: string;
  breadcrumbs: BreadcrumbItem[];
  backgroundImage?: string;
  waveColor?: string;
}

export function PageHero({
  title,
  subtitle,
  breadcrumbs,
  backgroundImage,
  waveColor = '#F9FAFB',
}: PageHeroProps) {
  const uid = useId().replace(/:/g, '');
  const strokeGradId = `hero-glow-stroke-${uid}`;
  const ribbonGradId = `hero-ribbon-${uid}`;
  const ambientGlowId = `hero-ambient-${uid}`;
  const blurId = `hero-blur-${uid}`;

  return (
    <section
      className={`page-hero${backgroundImage ? ' page-hero--with-bg' : ''}`}
      style={
        backgroundImage
          ? { backgroundImage: `url(${backgroundImage})` }
          : undefined
      }
    >
      {!backgroundImage && (
        <svg
          className="page-hero__waves"
          viewBox="0 0 1440 380"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={ambientGlowId} cx="78%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.34" />
              <stop offset="52%" stopColor="#1D4ED8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#061A30" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={ribbonGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0D9488" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.36" />
            </linearGradient>
            <linearGradient id={strokeGradId} x1="15%" y1="90%" x2="95%" y2="10%">
              <stop offset="0%" stopColor="#0D9488" stopOpacity="0.25" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#E0F2FE" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.5" />
            </linearGradient>
            <filter id={blurId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Soft sapphire glow on right side */}
          <rect width="1440" height="380" fill={`url(#${ambientGlowId})`} />

          {/* Sweeping translucent clinical wave shapes */}
          <path
            d="M520,380 C760,310 920,165 1170,70 C1285,26 1380,4 1440,0 L1440,380 Z"
            fill={`url(#${ribbonGradId})`}
          />
          <path
            d="M720,380 C930,305 1110,205 1295,120 C1360,90 1405,72 1440,62 L1440,380 Z"
            fill="rgba(14, 165, 233, 0.14)"
          />
          <path
            d="M840,380 C1020,340 1205,270 1440,210 L1440,380 Z"
            fill="rgba(45, 212, 191, 0.1)"
          />

          {/* Glowing cyan light trails */}
          <path
            d="M660,368 C890,320 1070,220 1265,98 C1345,48 1398,18 1440,4"
            fill="none"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="7"
            filter={`url(#${blurId})`}
            opacity="0.72"
          />
          <path
            d="M660,368 C890,320 1070,220 1265,98 C1345,48 1398,18 1440,4"
            fill="none"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="2.5"
          />
          <path
            d="M920,350 C1095,295 1255,255 1440,248"
            fill="none"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="5"
            filter={`url(#${blurId})`}
            opacity="0.55"
          />
          <path
            d="M920,350 C1095,295 1255,255 1440,248"
            fill="none"
            stroke="rgba(186, 230, 253, 0.78)"
            strokeWidth="1.8"
          />

          {/* Crisp bright node highlight along curve */}
          <circle cx="1178" cy="282" r="18" fill="#BAE6FD" opacity="0.22" filter={`url(#${blurId})`} />
          <circle cx="1310" cy="175" r="1.4" fill="#E0F2FE" opacity="0.55" />
          <circle cx="1365" cy="128" r="1.2" fill="#BAE6FD" opacity="0.45" />
          <circle cx="1392" cy="195" r="1.1" fill="#7DD3FC" opacity="0.45" />
          <circle cx="1272" cy="232" r="1.3" fill="#E0F2FE" opacity="0.4" />
        </svg>
      )}

      <div className="container page-hero__inner">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="breadcrumb__home">
            <Home size={14} aria-hidden="true" />
            <span>Home</span>
          </Link>
          {breadcrumbs.map((crumb) => (
            <span
              key={crumb.label}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <ChevronRight size={13} aria-hidden="true" />
              {crumb.to ? (
                <Link to={crumb.to}>{crumb.label}</Link>
              ) : (
                <span className="breadcrumb__current" aria-current="page">
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <h1 className="page-hero__title">{title}</h1>
        <p className="page-hero__subtitle">{subtitle}</p>
      </div>

      {/* Smooth layered bottom curl / wave */}
      <div className="page-hero__wave-bottom" aria-hidden="true">
        <svg viewBox="0 0 1440 96" preserveAspectRatio="none">
          <path
            d="M0,40 C260,4 610,72 990,82 C1190,87 1345,74 1440,54 L1440,96 L0,96 Z"
            fill="rgba(186, 230, 253, 0.38)"
          />
          <path
            d="M0,52 C280,12 620,76 995,86 C1190,91 1340,78 1440,60 L1440,96 L0,96 Z"
            fill="rgba(224, 242, 254, 0.72)"
          />
          <path
            d="M0,62 C290,22 630,82 1005,90 C1195,94 1345,82 1440,66 L1440,96 L0,96 Z"
            fill={waveColor}
          />
        </svg>
      </div>
    </section>
  );
}
