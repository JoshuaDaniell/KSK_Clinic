import { ArrowRight, CalendarPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Department } from '../data/departments';
import { DepartmentIcon } from './DepartmentIcon';

interface DepartmentCardProps {
  department: Department;
}

export function DepartmentCard({ department }: DepartmentCardProps) {
  return (
    <article
      className={`dept-card${department.featured ? ' dept-card--featured' : ''}`}
    >
      <div className="dept-card__top">
        <span className="dept-card__icon">
          <DepartmentIcon icon={department.icon} size={21} />
        </span>
        {department.featured && (
          <span className="dept-card__badge">Core Specialty</span>
        )}
      </div>

      <p className="dept-card__category">{department.category}</p>
      <h3 className="dept-card__title">{department.name}</h3>
      <p className="dept-card__desc">{department.shortDescription}</p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          paddingTop: '0.875rem',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <Link
          to={`/departments/${department.slug}`}
          className="dept-card__action"
          style={{ paddingTop: 0, borderTop: 0 }}
          aria-label={`Explore ${department.name} department`}
        >
          <span>Explore</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
        <Link
          to={`/book-appointment?department=${encodeURIComponent(department.slug)}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            color: 'var(--color-teal-hover)',
          }}
        >
          <CalendarPlus size={14} aria-hidden="true" />
          <span>Book</span>
        </Link>
      </div>
    </article>
  );
}
