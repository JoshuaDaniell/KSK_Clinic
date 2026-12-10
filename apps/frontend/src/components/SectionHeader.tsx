import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = 'left',
  action,
}: SectionHeaderProps) {
  if (action) {
    return (
      <div className="section-header section-header--split">
        <div style={{ maxWidth: '680px' }}>
          {eyebrow && <p className="section-header__eyebrow">{eyebrow}</p>}
          <h2 className="section-header__title">{title}</h2>
          {lead && <p className="section-header__lead">{lead}</p>}
        </div>
        <div>{action}</div>
      </div>
    );
  }

  return (
    <div
      className={`section-header${
        align === 'center' ? ' section-header--center' : ''
      }`}
    >
      {eyebrow && <p className="section-header__eyebrow">{eyebrow}</p>}
      <h2 className="section-header__title">{title}</h2>
      {lead && <p className="section-header__lead">{lead}</p>}
    </div>
  );
}
