interface ClinicLogoProps {
  variant?: 'light' | 'dark';
  size?: 'md' | 'lg';
}

export function ClinicLogo({ variant = 'light', size = 'md' }: ClinicLogoProps) {
  const titleColor = variant === 'light' ? '#FFFFFF' : '#0A2540';
  const subtitleColor = variant === 'light' ? '#CBD5E1' : '#334155';
  const dim = size === 'lg' ? 54 : 44;

  return (
    <span className="brand-link">
      <img
        src="/images/ksk-logo.png?v=2"
        alt="K.S.K Orthocare Clinic Official Logo"
        width={dim}
        height={dim}
        style={{
          width: `${dim}px`,
          height: `${dim}px`,
          objectFit: 'contain',
          borderRadius: '50%',
          flexShrink: 0,
          boxShadow:
            variant === 'light'
              ? '0 0 0 1px rgba(255, 255, 255, 0.22)'
              : '0 0 0 1px rgba(10, 37, 64, 0.14)',
        }}
      />
      <span className="brand-wordmark">
        <span className="brand-wordmark__title" style={{ color: titleColor }}>
          K.S.K Orthocare Clinic
        </span>
        <span className="brand-wordmark__subtitle" style={{ color: subtitleColor }}>
          Avadi, Chennai • Move Free. Live Full.
        </span>
      </span>
    </span>
  );
}
