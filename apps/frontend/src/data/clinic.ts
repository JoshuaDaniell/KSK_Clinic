export const CLINIC_INFO = {
  name: 'K.S.K Orthocare Clinic',
  shortName: 'K.S.K Orthocare',
  tagline: 'Expert Orthopaedic Care & Multispeciality Outpatient Services',
  city: 'Avadi, Chennai',
  addressLine1: 'Alpha towers, 3, block 4,',
  addressLine2: 'TNHB Mig V Block, Avadi, Chennai, Tamil Nadu 600054',
  fullAddress: 'Alpha towers, 3, block 4, TNHB Mig V Block, Avadi, Chennai, Tamil Nadu 600054',
  phoneDisplay: '97914 86151',
  phoneHref: 'tel:+919791486151',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=K.S.K+Orthocare+Clinic,+Alpha+towers,+3,+block+4,+TNHB+Mig+V+Block,+Avadi,+Chennai,+Tamil+Nadu+600054',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=K.S.K+Orthocare+Clinic,+Alpha+towers,+3,+block+4,+TNHB+Mig+V+Block,+Avadi,+Chennai,+Tamil+Nadu+600054',
  coordinates: {
    lat: 13.1182744,
    lon: 80.1015427,
  },
  openingHoursWeekday: 'Mon – Sat: 10:00 AM – 2:00 PM, 6:00 PM – 9:00 PM',
  openingHoursSunday: 'Sun: 10:00 AM – 2:00 PM',
  openingHoursNotice:
    'Mon – Sat: 10:00 AM – 2:00 PM, 6:00 PM – 9:00 PM | Sun: 10:00 AM – 2:00 PM',
  receptionNotice:
    'Call 97914 86151 or visit our Avadi clinic desk for appointment guidance, diagnostic support, home visits, and ambulance coordination.',
  verifiedDoctorNotice:
    'Doctor profiles display verified qualifications and Tamil Nadu Medical Council (TNMC) registration numbers from official clinic records. Confirmed consultation schedules appear when published by clinic administration.',
  verifiedFeedbackNotice:
    'K.S.K Orthocare Clinic publishes patient feedback strictly from verified, consented patient records. Verified patient stories will appear here once formally archived by our Patient Relations Desk.',
  copyright: `© ${new Date().getFullYear()} K.S.K Orthocare Clinic, Avadi, Chennai. All rights reserved.`,
};

export interface ClinicalPillar {
  id: string;
  title: string;
  description: string;
  icon: 'bone' | 'userCheck' | 'layers' | 'activity' | 'dumbbell' | 'heartHandshake';
}

export const WHY_CHOOSE_PILLARS: ClinicalPillar[] = [
  {
    id: 'orthopaedic-focused',
    title: 'Orthopaedic-Focused Healthcare',
    description:
      'Dedicated musculoskeletal care spanning fracture management, joint pain treatment, sports injuries, spine evaluation, and joint replacement.',
    icon: 'bone',
  },
  {
    id: 'qualified-professionals',
    title: 'Qualified Medical Professionals',
    description:
      'Led by TNMC-registered specialists in Orthopaedics and General Medicine delivering structured clinical evaluations.',
    icon: 'userCheck',
  },
  {
    id: 'comprehensive-services',
    title: 'Comprehensive Medical Services',
    description:
      'Thirteen coordinated outpatient and support services—including Pediatrics, Geriatric Care, Home Visits, and Ambulance coordination.',
    icon: 'layers',
  },
  {
    id: 'diagnostic-support',
    title: 'Diagnostic Support',
    description:
      'Integrated outpatient diagnostic access covering ECG, X-Ray, Blood Tests, and Bone Density Scan evaluations.',
    icon: 'activity',
  },
  {
    id: 'physiotherapy-rehab',
    title: 'Physiotherapy and Rehabilitation',
    description:
      'Guided rehabilitation programs aligned closely with orthopaedic recovery plans to restore strength and everyday mobility.',
    icon: 'dumbbell',
  },
  {
    id: 'patient-focused',
    title: 'Patient-Focused Consultation',
    description:
      'Clear clinical communication, transparent treatment discussions, and respectful outpatient care for individuals and families.',
    icon: 'heartHandshake',
  },
];

export interface DiagnosticHighlight {
  id: string;
  name: string;
  summary: string;
}

export const DIAGNOSTIC_HIGHLIGHTS: DiagnosticHighlight[] = [
  {
    id: 'ecg',
    name: 'ECG',
    summary: 'Electrocardiogram recording for baseline cardiac rhythm and pre-procedure medical checks.',
  },
  {
    id: 'x-ray',
    name: 'X-Ray',
    summary: 'In-house radiographic imaging for prompt fracture, joint alignment, and spine assessment.',
  },
  {
    id: 'blood-test',
    name: 'Blood Test',
    summary: 'Laboratory blood investigations supporting arthritis, metabolic, infection, and general health evaluation.',
  },
  {
    id: 'bone-density',
    name: 'Bone Density Scan',
    summary: 'Bone mineral density assessment support for osteopenia and osteoporosis risk screening.',
  },
  {
    id: 'physiotherapy',
    name: 'Physiotherapy',
    summary: 'Guided musculoskeletal rehabilitation, post-fracture mobilization, and strength recovery programs.',
  },
  {
    id: 'diagnostic-labs',
    name: 'Diagnostic Labs',
    summary: 'Reliable outpatient diagnostic laboratory testing for timely clinical correlation and follow-up.',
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
      'Dedicated musculoskeletal evaluation suite for lower-limb and joint fracture assessment, alignment review, plaster cast application, and splint immobilization.',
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
    title: 'Diagnostic Support & Observation Ward',
    category: 'Clinical Infrastructure',
    summary:
      'In-house X-ray, ECG, and clean three-bed patient observation bay supporting timely outpatient evaluation and recovery monitoring.',
    highlights: [
      'Digital X-Ray imaging and ECG diagnostic support',
      'Clean three-bed observation bay with privacy curtains',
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
      'Organized clinic reception and calm seating for elderly patients, children, and caregivers visiting K.S.K Orthocare Clinic.',
    highlights: [
      'Accessible entry and clear clinic wayfinding',
      'Direct phone desk support at 97914 86151',
      'Dedicated family waiting and consultation coordination',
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
      'Register online or at the clinic reception desk (or call 97914 86151 for guidance).',
      'Complete preliminary vital-signs screening where clinically indicated.',
      'Consult with your treating doctor and review diagnostic or care steps.',
      'Receive a written care summary, diagnostic guidance, or physiotherapy plan.',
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
      'Patients and caregivers may record verified visit feedback directly at the clinic reception desk after consultation.',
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
