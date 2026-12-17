export type AchievementCategory =
  | 'Healthcare Honours'
  | 'Clinical Research & Screening'
  | 'Clinical Excellence'
  | 'Public Health Outreach';

export interface ClinicAchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  recipient: string;
  organizer: string;
  dateLabel: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export const CLINIC_ACHIEVEMENTS: ClinicAchievementItem[] = [
  {
    id: 'iisc-healthcare-summit-2025',
    title: 'Commendation Award — Healthcare Summit 2025',
    category: 'Healthcare Honours',
    recipient: 'K.S.K Orthocare Clinic (Dr. K.S.K. Meeran Hussain & Dr. Fathima Afshan H.S)',
    organizer: 'Healthcare Summit 2025 • Indian Institute of Science (IISc), Bangalore',
    dateLabel: '2025',
    description:
      'K.S.K Orthocare Clinic received the Commendation Award at the Healthcare Summit 2025 held at the Indian Institute of Science (IISc), Bangalore, recognising dedicated orthopaedic and patient-centred outpatient care.',
    imageUrl: '/images/achievements/award-iisc-summit-2025.jpg',
    imageAlt:
      'Dr. Fathima Afshan H.S and Dr. K.S.K. Meeran Hussain receiving the Commendation Award at the Healthcare Summit 2025 held at IISc Bangalore',
  },
  {
    id: 'oscars-of-healthcare-stage-2026',
    title: 'Young Medical Professional Achiever Award — Stage Honour',
    category: 'Healthcare Honours',
    recipient: 'Dr. K.S.K. Meeran Hussain',
    organizer: 'Indian Medical Association (IMA Salem) & Medverse Summit • Salem',
    dateLabel: '26 September 2026',
    description:
      'Dr. K.S.K. Meeran Hussain was presented with the Young Medical Professional Achiever Award on stage at The Oscars of Healthcare ceremony organised by IMA (Salem) and Medverse Summit in Salem, Tamil Nadu.',
    imageUrl: '/images/achievements/award-oscars-stage-2026.jpg',
    imageAlt:
      'Dr. K.S.K. Meeran Hussain receiving the Young Medical Professional Achiever Award on stage from IMA Salem and Medverse Summit in Salem',
  },
  {
    id: 'oscars-of-healthcare-poster-2026',
    title: 'Award Winner — The Oscars of Healthcare 2026',
    category: 'Healthcare Honours',
    recipient: 'Dr. K.S.K. Meeran Hussain (Consultant Orthopaedician, KSK Orthocare)',
    organizer: 'Medverse Hospital Growth Summit 2026 & IMA – Salem • Sree Varalakshmi Mahaal',
    dateLabel: '26 September 2026',
    description:
      'Official award winner announcement honouring Dr. K.S.K. Meeran Hussain with the Young Medical Professional Achiever Award at The Oscars of Healthcare — The Pinnacle of Healthcare Excellence.',
    imageUrl: '/images/achievements/award-oscars-poster-2026.jpg',
    imageAlt:
      'Official award winner feature for Dr. K.S.K. Meeran Hussain at The Oscars of Healthcare 2026 presented by Medverse and IMA Salem',
  },
  {
    id: 'world-book-of-records-london-2026',
    title: 'World Book of Records (London) — Certificate of Participation',
    category: 'Clinical Research & Screening',
    recipient: 'Dr. Meeran Hussain (Chennai, Tamil Nadu)',
    organizer: 'World Book of Records (London) • Peripheral Neuropathy Screening Study (UID: WIX97560)',
    dateLabel: '03 June 2026',
    description:
      'Certified by the World Book of Records, London for participating in the landmark Peripheral Neuropathy Screening Study (3–12 May 2026, organised by Corona Remedies Limited) alongside 4,126 doctors promoting awareness of peripheral neuropathic pain.',
    imageUrl: '/images/achievements/award-world-book-records-2026.jpg',
    imageAlt:
      'World Book of Records London Certificate of Participation awarded to Dr. Meeran Hussain for the Peripheral Neuropathy Screening Study',
  },
  {
    id: 'award-of-honour-neuropathic-pain',
    title: 'Award of Honour — Dedicated Service in Neuropathic Pain',
    category: 'Clinical Excellence',
    recipient: 'Dr. K.S.K. Meeran Hussain & K.S.K Orthocare Clinic',
    organizer: 'Medley (Integrity in Medicine) • Nortipan-M',
    dateLabel: 'Honour Plaque',
    description:
      'Award of Honour presented in sincere gratitude for dedicated service to society and sustained clinical efforts toward bringing relief to patients living with neuropathic pain.',
    imageUrl: '/images/achievements/award-neuropathic-honour.jpg',
    imageAlt:
      'Gold Award of Honour plaque recognising dedicated service to patients suffering from neuropathic pain',
  },
  {
    id: 'radio-mirchi-nerve-pain-2025',
    title: 'Certificate of Appreciation — Radio Mirchi 98.3 FM Awareness',
    category: 'Public Health Outreach',
    recipient: 'Dr. K.S.K. Meeran Hussain',
    organizer: 'Medley (Integrity in Medicine) & Radio Mirchi 98.3 FM',
    dateLabel: '06 May 2025',
    description:
      'Certificate of Appreciation awarded to Dr. K.S.K. Meeran Hussain for his invaluable support in spreading public medical awareness on nerve pain management to Radio Mirchi 98.3 FM listeners.',
    imageUrl: '/images/achievements/award-radio-mirchi-2025.jpg',
    imageAlt:
      'Certificate of Appreciation from Radio Mirchi 98.3 FM and Medley presented to Dr. K.S.K. Meeran Hussain for nerve pain management awareness',
  },
];
