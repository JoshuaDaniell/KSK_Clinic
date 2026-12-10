export interface ServiceCategory {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  includedServices: string[];
  linkedDepartmentSlugs: string[];
}

export const CLINICAL_SERVICES: ServiceCategory[] = [
  {
    id: 'orthopaedic-care',
    title: 'Orthopaedic & Musculoskeletal Care',
    subtitle: 'Core Specialty Pathway',
    description:
      'Structured outpatient assessment and non-operative as well as post-surgical follow-up care for bone, joint, ligament, and spine conditions.',
    includedServices: [
      'Fracture assessment, cast application, and splint immobilization',
      'Knee, hip, shoulder, and ankle arthritis evaluation',
      'Cervical and lumbar spine pain & posture management',
      'Sports injury screening and ligament sprain care',
      'Osteoporosis & bone-health screening coordination',
    ],
    linkedDepartmentSlugs: ['orthopedics', 'physiotherapy'],
  },
  {
    id: 'physiotherapy-rehab',
    title: 'Physiotherapy & Functional Rehabilitation',
    subtitle: 'Movement & Recovery',
    description:
      'Goal-oriented rehabilitation protocols designed to restore joint mobility, reduce pain, and build protective strength after trauma or chronic strain.',
    includedServices: [
      'Post-fracture and post-cast joint mobilization',
      'Ergonomic spine and neck rehabilitation programs',
      'Osteoarthritis muscle-strengthening routines',
      'Gait, balance, and fall-prevention training for seniors',
      'Guided home-exercise progression plans',
    ],
    linkedDepartmentSlugs: ['physiotherapy', 'orthopedics'],
  },
  {
    id: 'family-primary-care',
    title: 'Primary Family & Pediatric Medicine',
    subtitle: 'Everyday Health',
    description:
      'Accessible outpatient consultations for adults, children, and older family members managing acute illnesses or routine health checks.',
    includedServices: [
      'Acute fever, respiratory, and infection consultations',
      'Pediatric growth, nutrition, and developmental checkups',
      'Adult hypertension and preventive health monitoring',
      'ENT, vision, and oral health outpatient evaluations',
      'Coordinated specialist referrals within the clinic',
    ],
    linkedDepartmentSlugs: ['general-physician', 'pediatrics', 'ent', 'ophthalmology', 'dentistry'],
  },
  {
    id: 'chronic-metabolic',
    title: 'Cardiometabolic, Endocrine & Women’s Care',
    subtitle: 'Long-Term Continuity',
    description:
      'Integrated outpatient management for chronic cardiovascular, hormonal, and women’s health needs supported by clinical nutrition.',
    includedServices: [
      'Diabetes mellitus and thyroid disorder management',
      'Blood pressure and preventive cardiovascular risk review',
      'Gynecological, menstrual, and PCOS clinical care',
      'Dermatology consultations for chronic skin and hair concerns',
      'Confidential psychiatric and sleep-wellness consultations',
    ],
    linkedDepartmentSlugs: ['cardiology', 'endocrinology', 'gynecology', 'dermatology', 'psychiatry'],
  },
  {
    id: 'clinical-nutrition',
    title: 'Clinical Dietetics & Preventive Nutrition',
    subtitle: 'Therapeutic Lifestyle',
    description:
      'Personalized nutritional guidance integrated with medical treatment plans for metabolic control, bone healing, and family wellness.',
    includedServices: [
      'Therapeutic meal plans for diabetes and heart health',
      'Bone, calcium, and protein recovery plans for fracture patients',
      'Joint-protective weight management guidance',
      'Pediatric and maternal nutritional counselling',
      'Micronutrient deficiency correction strategies',
    ],
    linkedDepartmentSlugs: ['dietetics', 'nutrition', 'endocrinology'],
  },
];
