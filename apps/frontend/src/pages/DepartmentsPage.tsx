import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DepartmentCard } from '../components/DepartmentCard';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { DEPARTMENTS, type Department } from '../data/departments';

const CATEGORIES: Array<'All' | Department['category']> = [
  'All',
  'Orthopaedic & Rehab',
  'Primary & Family Care',
  'Medical & Surgical Specialties',
  'Preventive & Lifestyle Care',
];

export function DepartmentsPage() {
  const [activeCategory, setActiveCategory] = useState<'All' | Department['category']>('All');

  const filtered =
    activeCategory === 'All'
      ? DEPARTMENTS
      : DEPARTMENTS.filter((dept) => dept.category === activeCategory);

  return (
    <>
      <PageHero
        title="Medical Departments"
        subtitle="Explore all 14 clinical departments at K.S.K Orthocare Clinic—each structured to deliver focused outpatient evaluation, clear guidance, and coordinated multidisciplinary support."
        breadcrumbs={[{ label: 'Departments' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <SectionHeader
            eyebrow="14 Specialties"
            title="Select a Department to Explore Clinical Scope"
            lead="Filter by care group or open any department below for full details on conditions managed, diagnostic approach, and visit preparation."
            action={
              <Link to="/book-appointment" className="btn btn--primary">
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            }
          />

          <div className="dept-filter-bar" role="tablist" aria-label="Department category filter">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-pill${activeCategory === category ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category === 'All' ? `All Departments (${DEPARTMENTS.length})` : category}
              </button>
            ))}
          </div>

          <div className="dept-grid">
            {filtered.map((department) => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
