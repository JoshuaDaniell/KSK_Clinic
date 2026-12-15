import { Bone } from 'lucide-react';

interface ClinicalHighlightBannerProps {
  message?: string;
}

export function ClinicalHighlightBanner({
  message = 'Non-operative management for all bones and joints',
}: ClinicalHighlightBannerProps) {
  return (
    <div
      className="clinical-highlight-banner"
      role="region"
      aria-label="Clinic Care Highlight"
    >
      <div className="container clinical-highlight-banner__inner">
        <span className="clinical-highlight-banner__icon" aria-hidden="true">
          <Bone size={16} />
        </span>
        <p className="clinical-highlight-banner__text">{message}</p>
      </div>
    </div>
  );
}
