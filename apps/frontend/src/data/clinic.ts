export const CLINIC_INFO = {
  name: 'K.S.K Orthocare Clinic',
  shortName: 'K.S.K Orthocare',
  tagline: 'Comprehensive Orthopaedic & Multispeciality Outpatient Care',
  city: 'Avadi, Chennai',
  addressLine1: '12, 1st Main Road, JB Estate',
  addressLine2: 'Avadi, Chennai, Tamil Nadu – 600054',
  fullAddress: '12, 1st Main Road, JB Estate, Avadi, Chennai, Tamil Nadu – 600054',
  receptionNotice:
    'In-person registration, specialist consultation schedules, and verified clinic phone lines are coordinated directly through the JB Estate front desk.',
  verifiedDoctorNotice:
    'To maintain strict clinical accuracy, verified specialist names, medical registration numbers, qualifications, and daily consultation hours are confirmed directly at the clinic reception desk and published only upon official clinician verification.',
  verifiedFeedbackNotice:
    'K.S.K Orthocare Clinic publishes patient feedback strictly from verified, consented patient records. Verified patient stories and clinical outcome summaries will appear here once formally archived by our Patient Relations Desk.',
  copyright: `© ${new Date().getFullYear()} K.S.K Orthocare Clinic, Avadi, Chennai. All rights reserved.`,
};

export interface ClinicalPillar {
  id: string;
  title: string;
  description: string;
  icon: 'shield' | 'layers' | 'activity' | 'mapPin';
}

export const WHY_CHOOSE_PILLARS: ClinicalPillar[] = [
  {
    id: 'orthopaedic-focus',
    title: 'Dedicated Orthopaedic Leadership',
    description:
      'Focused evaluation and structured management for bone, joint, spine, sports, and trauma conditions supported by guided physiotherapy.',
    icon: 'activity',
  },
  {
    id: 'multispeciality',
    title: '14 Specialties Under One Roof',
    description:
      'Seamless outpatient coordination across medical, surgical, dental, mental health, and nutritional disciplines without fragmented visits.',
    icon: 'layers',
  },
  {
    id: 'evidence-based',
    title: 'Protocol-Driven Clinical Standards',
    description:
      'Clear diagnostic pathways, hygiene-first consultation suites, and transparent treatment explanations tailored for patients and families.',
    icon: 'shield',
  },
  {
    id: 'accessible-avadi',
    title: 'Accessible Neighbourhood Location',
    description:
      'Located at 1st Main Road, JB Estate in Avadi, Chennai, designed for comfortable outpatient access for seniors, children, and working families.',
    icon: 'mapPin',
  },
];

export interface FacilityItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export const CLINIC_FACILITIES: FacilityItem[] = [
  {
    id: 'orthopaedic-suite',
    title: 'Orthopaedic Evaluation & Plaster Suite',
    category: 'Musculoskeletal Care',
    summary:
      'Dedicated musculoskeletal evaluation suite for lower-limb and joint fracture assessment, pre- and post-treatment alignment review, plaster cast application, and splint immobilization.',
    highlights: [
      'Lower-limb, ankle, knee, and hip alignment & fracture assessment',
      'Plaster cast application, bracing, and post-fixation follow-up care',
      'In-house digital X-ray review and wheelchair-accessible entryways',
    ],
    image: '/images/clinic/facility-ortho-legs.jpg',
    imageAlt: 'Clean anatomical lower-limb and leg skeletal radiograph showing hip, knee, tibia, fibula, and ankle alignment',
  },
  {
    id: 'physiotherapy-unit',
    title: 'Physiotherapy & Rehabilitation Unit',
    category: 'Rehabilitation',
    summary:
      'Guided rehabilitation bay focused on back-pain relief, seated spine & neck mobility stretches, post-fracture joint mobilization, and functional gait recovery.',
    highlights: [
      'Supervised spine, neck, shoulder, and lower-back stretch therapy',
      'Post-cast range-of-motion and muscle-strengthening protocols',
      'Ergonomic posture training and direct orthopaedic care coordination',
    ],
    image: '/images/clinic/facility-physio-rehab.jpg',
    imageAlt: 'Physiotherapist guiding a seated patient through posture and lower-back mobility stretches in a bright rehabilitation room',
  },
  {
    id: 'outpatient-diagnostics',
    title: 'Outpatient Consultation & Vitals Monitoring',
    category: 'Clinical Infrastructure',
    summary:
      'Well-ventilated multispeciality consultation rooms supported by calibrated vital-signs screening and sterile minor procedure readiness.',
    highlights: [
      'Private, sound-insulated consultation suites',
      'Pre-consultation vitals and triage documentation',
      'Infection-control and surface sanitization protocols',
    ],
    image: '/images/clinic/clinic-observation-ward.jpg',
    imageAlt: 'Clean three-bed observation and outpatient care ward',
  },
  {
    id: 'patient-lounge',
    title: 'Patient Reception & Comfort Lounge',
    category: 'Patient Experience',
    summary:
      'Organized front-desk registration, calm seating for elderly patients and families, and barrier-free movement across clinic zones.',
    highlights: [
      'Ground-floor friendly access at JB Estate, Avadi',
      'Clear departmental wayfinding and registration desk',
      'Dedicated family waiting and hydration area',
    ],
    image: '/images/clinic/clinic-emblem-wall.jpg',
    imageAlt: 'K.S.K Orthocare Clinic emblem and patient welcome wall',
  },
];

export interface PatientGuideSection {
  id: string;
  title: string;
  items: string[];
}

export const PATIENT_INFO_SECTIONS: PatientGuideSection[] = [
  {
    id: 'what-to-bring',
    title: 'What to Bring for Your Outpatient Visit',
    items: [
      'Previous medical prescriptions, discharge summaries, and diagnostic reports.',
      'Existing X-rays, MRI/CT scan films or digital reports, and recent blood work.',
      'A list of current medications, supplements, and known drug or food allergies.',
      'For pediatric visits, carry the child’s immunization record and growth chart.',
    ],
  },
  {
    id: 'visit-workflow',
    title: 'Outpatient Visit Flow at the Clinic',
    items: [
      'Arrive at the JB Estate reception desk for registration and department routing.',
      'Complete preliminary vital-signs screening where clinically indicated.',
      'Consult with the assigned department specialist and review diagnostic or care steps.',
      'Receive a written care summary, follow-up guidance, or cross-department referral.',
    ],
  },
  {
    id: 'patient-rights',
    title: 'Patient Rights & Transparent Care',
    items: [
      'Right to clear explanations of clinical findings, alternatives, and expected recovery steps.',
      'Respectful, private, and confidential handling of all personal medical records.',
      'Accessible assistance for senior citizens, post-trauma patients, and caregivers.',
      'Direct channel at reception to share suggestions or clinical service feedback.',
    ],
  },
];

export interface FeedbackStandard {
  title: string;
  description: string;
}

export const FEEDBACK_STANDARDS: FeedbackStandard[] = [
  {
    title: 'In-Clinic Feedback Register',
    description:
      'Patients and caregivers may record verified visit feedback directly at the JB Estate reception desk after consultation.',
  },
  {
    title: 'Zero Unverified Reviews',
    description:
      'We do not display synthetic ratings or unauthenticated online quotes—only formally consented patient feedback is published.',
  },
  {
    title: 'Clinical Quality Review',
    description:
      'Every patient suggestion is reviewed by clinic administration to improve waiting comfort, clarity of communication, and care continuity.',
  },
];
