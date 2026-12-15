export interface OfficialDoctorProfile {
  id: number;
  slug: string;
  fullName: string;
  designation: string;
  qualifications: string;
  speciality: string;
  fellowship: string | null;
  tnmcRegNo: string;
  departmentId: number;
  departmentSlug: string;
  departmentName: string;
  profileImageUrl: string | null;
  consultationFee: number | null;
  bio: string | null;
  isActive: boolean;
  confirmedSchedule?: Array<{
    dayOfWeek: number;
    sessionType: 'Morning' | 'Evening';
    startTime: string;
    endTime: string;
  }>;
}

export const OFFICIAL_DOCTORS: OfficialDoctorProfile[] = [
  {
    id: 2,
    slug: 'dr-ksk-meeran-hussain',
    fullName: 'Dr. KSK Meeran Hussain',
    designation: 'Consultant Orthopaedic Surgeon',
    qualifications: 'MBBS, DNB (Orthopaedics), FIJR',
    speciality:
      'Orthopedic Surgeon Specialist — All Bones, Joints & Spine Diseases',
    fellowship: 'Fellowship in Joint Replacements (DePuy Synthes)',
    tnmcRegNo: '118493',
    departmentId: 8,
    departmentSlug: 'orthopedics',
    departmentName: 'Orthopedics',
    profileImageUrl: '/images/clinic/hero-orthopaedic-surgeon.jpg',
    consultationFee: null,
    bio: null,
    isActive: true,
  },
  {
    id: 1,
    slug: 'dr-fathima-afshan-hs',
    fullName: 'Dr. Fathima Afshan H.S',
    designation: 'Consultant Physician',
    qualifications: 'MBBS, MD (CMC Vellore)',
    speciality:
      'Pathologist, Women Wellness, Diabetology, Paediatric, Geriatric & General Care',
    fellowship: null,
    tnmcRegNo: '123446',
    departmentId: 1,
    departmentSlug: 'general-physician',
    departmentName: 'General Medicine',
    profileImageUrl: '/images/clinic/dr-fathima-afshan.jpg',
    consultationFee: null,
    bio: null,
    isActive: true,
  },
];

export function resolveDoctorSpeciality(
  speciality: string,
  official?: Pick<OfficialDoctorProfile, 'speciality'> | null
): string {
  const normalized = speciality.trim();
  if (
    (normalized === 'General Medicine & Outpatient Care' ||
      normalized === 'Orthopaedics, Fracture Care & Joint Replacement') &&
    official?.speciality
  ) {
    return official.speciality;
  }
  return speciality;
}
