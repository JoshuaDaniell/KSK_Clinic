import { ShieldCheck } from 'lucide-react';

interface VerifiedNoticeProps {
  title: string;
  message: string;
}

export function VerifiedNotice({ title, message }: VerifiedNoticeProps) {
  return (
    <div className="verified-notice" role="note">
      <ShieldCheck
        size={20}
        className="verified-notice__icon"
        aria-hidden="true"
      />
      <div>
        <p className="verified-notice__title">{title}</p>
        <p className="verified-notice__text">{message}</p>
      </div>
    </div>
  );
}
