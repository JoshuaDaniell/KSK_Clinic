export type GalleryCategory =
  | 'Clinic Infrastructure'
  | 'Reception Area'
  | 'Consultation Rooms'
  | 'Medical Facilities'
  | 'Healthcare Activities'
  | 'Clinic Events'
  | 'Patient Awareness Activities';

export interface GalleryItem {
  id: number | string;
  title: string;
  category: string;
  caption: string | null;
  imageUrl: string;
  altText: string;
  displayOrder: number;
  isPublished?: boolean;
}

export const GALLERY_CATEGORIES_LIST: GalleryCategory[] = [
  'Clinic Infrastructure',
  'Reception Area',
  'Consultation Rooms',
  'Medical Facilities',
  'Healthcare Activities',
  'Clinic Events',
  'Patient Awareness Activities',
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'clinic-emblem-wall',
    title: 'K.S.K Orthocare Clinic Crest & Philosophy Wall',
    category: 'Clinic Infrastructure',
    caption:
      'Clinic reception feature wall displaying the K.S.K Orthocare emblem and "Movement Is Medicine" ethos.',
    imageUrl: '/images/clinic/clinic-emblem-wall.jpg',
    altText:
      'K.S.K Orthocare Clinic emblem and Movement Is Medicine wall at Avadi clinic',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'clinic-consultation',
    title: 'Orthopaedic & Specialist Consultation Suite',
    category: 'Consultation Rooms',
    caption:
      'Outpatient consultation room equipped with anatomical spine and knee joint models for clear patient education.',
    imageUrl: '/images/clinic/clinic-consultation.jpg',
    altText:
      'Doctor consulting patients across desk with spine and knee joint models at K.S.K Orthocare Clinic',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'clinic-director-desk',
    title: 'Clinical Leadership Office',
    category: 'Consultation Rooms',
    caption: 'Main specialist office inside K.S.K Orthocare Clinic, JB Estate, Avadi.',
    imageUrl: '/images/clinic/clinic-director-desk.jpg',
    altText: 'Clinician seated at desk below K.S.K Orthocare signage',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'clinic-xray-suite',
    title: 'Digital Radiography & X-Ray Facility',
    category: 'Medical Facilities',
    caption:
      'In-house diagnostic X-ray unit supporting prompt musculoskeletal and fracture imaging.',
    imageUrl: '/images/clinic/clinic-xray-suite.jpg',
    altText: 'Medical X-ray diagnostic room at K.S.K Orthocare Clinic',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'clinic-observation-ward',
    title: 'Day-Care & Observation Ward',
    category: 'Medical Facilities',
    caption:
      'Clean three-bed patient observation bay with privacy curtains and bedside support.',
    imageUrl: '/images/clinic/clinic-observation-ward.jpg',
    altText:
      'Three-bed observation room with blue privacy curtains at K.S.K Orthocare Clinic',
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: 'clinic-orthotic-supports',
    title: 'Orthopaedic Bracing & Support Unit',
    category: 'Medical Facilities',
    caption:
      'Dedicated cabinet housing cervical collars, knee braces, lumbo-sacral supports, and splinting aids.',
    imageUrl: '/images/clinic/clinic-orthotic-supports.jpg',
    altText:
      'Orthopaedic supports and bracing cabinet with cervical collars and knee braces',
    displayOrder: 6,
    isPublished: true,
  },
  {
    id: 'clinic-inauguration-wall',
    title: 'Clinic Inauguration & Community Milestone',
    category: 'Clinic Events',
    caption:
      'Clinic team and community guests marking the establishment of K.S.K Orthocare Clinic.',
    imageUrl: '/images/clinic/clinic-inauguration-wall.jpg',
    altText:
      'Clinic inauguration ceremony in front of K.S.K Orthocare logo wall',
    displayOrder: 7,
    isPublished: true,
  },
  {
    id: 'clinic-award-recognition',
    title: 'IMA Salem & Medverse Summit Recognition (Sept 2026)',
    category: 'Clinic Events',
    caption:
      'Dr. K.S.K. Meeran Hussain receiving the Young Medical Professional Achiever Award in Salem.',
    imageUrl: '/images/clinic/clinic-award-recognition.jpg',
    altText:
      'Award presentation at Medverse Summit and Indian Medical Association Salem',
    displayOrder: 8,
    isPublished: true,
  },
  {
    id: 'clinic-outreach-camp',
    title: 'Community Healthcare Outreach Camp',
    category: 'Clinic Events',
    caption:
      'Clinic team and local leaders participating in a neighbourhood medical outreach initiative.',
    imageUrl: '/images/clinic/clinic-outreach-camp.jpg',
    altText:
      'Community health camp event with clinic medical staff and community members',
    displayOrder: 9,
    isPublished: true,
  },
  {
    id: 'clinic-ecg-camp',
    title: 'Preventive Cardiac & ECG Screening Camp',
    category: 'Patient Awareness Activities',
    caption:
      'On-site ECG screening and preventive health awareness checkup during community camp.',
    imageUrl: '/images/clinic/clinic-ecg-camp.jpg',
    altText:
      'ECG screening checkup conducted during community patient awareness camp',
    displayOrder: 10,
    isPublished: true,
  },
];
