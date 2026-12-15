export interface MedicalServiceItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  shortDescription: string;
  overview: string;
  whatItInvolves: string[];
  whenToSeekCare: string[];
  facilitiesNote: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  linkedDepartmentId: number | null;
  linkedDepartmentSlug: string | null;
  displayOrder: number;
  isFeatured: boolean;
  isPublished?: boolean;
}

export const OFFICIAL_SERVICES: MedicalServiceItem[] = [
  {
    id: 1,
    slug: 'fracture-care',
    title: 'Fracture Care',
    subtitle: 'Operative & Non-Operative Management',
    shortDescription:
      'Operative and non-operative fracture management, outpatient assessment, X-ray review, plaster cast immobilization, and structured healing follow-up.',
    overview:
      'Our Fracture Care service provides comprehensive operative and non-operative management for bone fractures, hairline cracks, and acute limb injuries, backed by in-house X-ray evaluation and structured orthopaedic follow-up.',
    whatItInvolves: [
      'Clinical examination of the injured limb and joint stability',
      'In-house X-ray evaluation to confirm bone alignment',
      'Non-operative plaster cast, splint, or brace immobilization and operative fixation planning when indicated',
      'Periodic follow-up reviews and transition to guided physiotherapy',
    ],
    whenToSeekCare: [
      'Sudden pain, swelling, or bruising following a fall or impact',
      'Inability to bear weight on a leg or move an arm comfortably',
      'Visible limb deformity or tenderness directly over bone',
    ],
    facilitiesNote: 'Supported by in-house X-Ray diagnostics and orthopaedic immobilization supplies.',
    imageUrl: '/images/services/fracture-care.jpg',
    imageAlt: 'Orthopaedic digital X-ray suite for fracture evaluation',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 1,
    isFeatured: true,
  },
  {
    id: 2,
    slug: 'joint-pain-treatment',
    title: 'Joint Pain Treatment',
    subtitle: 'PRP & Steroid Treatment',
    shortDescription:
      'Comprehensive evaluation for knee, shoulder, hip, and ankle discomfort, including clinician-guided PRP and steroid treatment options.',
    overview:
      'Joint Pain Treatment at K.S.K Orthocare Clinic addresses acute and chronic joint discomfort through clinical assessment, conservative mobility care, and targeted interventional options such as PRP and steroid treatment when clinically indicated by our orthopaedic specialist.',
    whatItInvolves: [
      'Physical joint mobility, swelling, and biomechanical assessment',
      'Review of X-rays or prior joint imaging studies',
      'Conservative medical management and targeted physiotherapy plans',
      'Clinician-evaluated PRP or intra-articular steroid treatment where appropriate',
    ],
    whenToSeekCare: [
      'Persistent knee, shoulder, hip, or ankle pain lasting beyond a few days',
      'Joint stiffness on waking or discomfort during stairs and walking',
      'Recurrent swelling or restricted everyday movement',
    ],
    facilitiesNote: 'Evaluated directly in our orthopaedic consultation suites.',
    imageUrl: '/images/services/joint-pain-treatment.jpg',
    imageAlt: 'Doctor consulting patients regarding joint pain and mobility',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 2,
    isFeatured: true,
  },
  {
    id: 3,
    slug: 'rheumatoid-arthritis',
    title: 'Rheumatoid Arthritis Management',
    subtitle: 'HA Injections & Structured Arthritis Care',
    shortDescription:
      'Long-term joint protection and outpatient arthritis care, including HA injections and clinician-approved treatment information.',
    overview:
      'Rheumatoid Arthritis Management focuses on early symptom recognition, inflammatory joint monitoring, and preserving everyday joint function through individualized medical guidance, blood work review, and Hyaluronic Acid (HA) injection options when advised by the treating clinician.',
    whatItInvolves: [
      'Evaluation of morning joint stiffness and symmetrical swelling',
      'Targeted blood panel and inflammatory marker coordination',
      'Clinician-approved symptom-modifying and joint-protective regimens',
      'Hyaluronic Acid (HA) joint injection guidance where clinically appropriate',
    ],
    whenToSeekCare: [
      'Morning stiffness in hands, wrists, or feet lasting more than 30 minutes',
      'Symmetrical swelling, warmth, or tenderness across multiple joints',
      'Gradual difficulty gripping objects or walking comfortably',
    ],
    facilitiesNote: 'Supported by Blood Test diagnostics and physiotherapy coordination.',
    imageUrl: '/images/services/rheumatoid-arthritis.jpg',
    imageAlt: 'Consultant orthopaedic specialist in white clinical coat',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 3,
    isFeatured: false,
  },
  {
    id: 4,
    slug: 'sports-injuries',
    title: 'Sports Injuries',
    subtitle: 'Ligament & Tendon Repair • Operative & Non-Operative Management',
    shortDescription:
      'Operative and non-operative management for ligament sprains, tendon tears, overuse strains, and safe return-to-activity planning.',
    overview:
      'Our Sports Injuries service supports recreational athletes, students, and active adults recovering from ankle sprains, knee ligament injuries, rotator cuff strain, and tendonitis—spanning accurate diagnosis, operative and non-operative management, ligament & tendon repair pathways, and progressive rehabilitation.',
    whatItInvolves: [
      'Focused ligament laxity and tendon integrity assessment',
      'Imaging review to evaluate partial vs. complete tears',
      'Operative and non-operative management including ligament & tendon repair planning',
      'Structured return-to-sport strength and agility conditioning',
    ],
    whenToSeekCare: [
      'Twisting injury with a popping sensation or immediate joint swelling',
      'Feeling of knee or ankle instability during walking or turning',
      'Persistent tendon pain around the shoulder, elbow, or heel',
    ],
    facilitiesNote: 'Integrated with in-house Physiotherapy & Rehabilitation.',
    imageUrl: '/images/services/sports-injuries.jpg',
    imageAlt: 'Guided sports injury recovery and joint mobility exercise',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 4,
    isFeatured: true,
  },
  {
    id: 5,
    slug: 'physiotherapy-rehabilitation',
    title: 'Physiotherapy & Rehabilitation',
    subtitle: 'Post-Injury, Spine & Mobility Recovery',
    shortDescription:
      'Supervised exercise therapy, posture correction, post-fracture mobilization, and strength restoration tailored to recovery goals.',
    overview:
      'Physiotherapy & Rehabilitation works closely alongside orthopaedic and medical consultations to restore joint range of motion, relieve mechanical back and neck stiffness, and rebuild supportive muscular strength safely.',
    whatItInvolves: [
      'Individualized range-of-motion, posture, and gait assessment',
      'Post-fracture and post-cast joint mobilization protocols',
      'Targeted lower-back, cervical spine, and shoulder strengthening',
      'Practical home-exercise guidance for sustained independence',
    ],
    whenToSeekCare: [
      'Joint stiffness following plaster cast removal or surgery',
      'Mechanical neck or lower-back discomfort from posture or strain',
      'Balance concerns or muscle weakness limiting daily walking',
    ],
    facilitiesNote: 'Dedicated Physiotherapy & Rehabilitation Unit at the clinic.',
    imageUrl: '/images/services/physiotherapy-rehab.jpg',
    imageAlt: 'Physiotherapist guiding a seated patient through rehabilitation stretches',
    linkedDepartmentId: 12,
    linkedDepartmentSlug: 'physiotherapy',
    displayOrder: 5,
    isFeatured: true,
  },
  {
    id: 6,
    slug: 'spine-surgery',
    title: 'Spine Surgery',
    subtitle: 'Cervical & Lumbar Spine Evaluation',
    shortDescription:
      'Specialist spine assessment for disc herniation, sciatica, spinal stenosis, and conservative or surgical care planning.',
    overview:
      'Our Spine Surgery service provides careful clinical and neurological evaluation for neck and lower-back disorders. Initial management prioritizes conservative care and physiotherapy wherever appropriate, with specialist surgical consultation discussed transparently when clinically indicated.',
    whatItInvolves: [
      'Comprehensive neurological and spinal alignment examination',
      'Review of spine X-rays and MRI studies',
      'Structured non-operative spine therapy and posture guidance',
      'Surgical evaluation and post-operative follow-up when indicated',
    ],
    whenToSeekCare: [
      'Back or neck pain radiating down an arm or leg (sciatica)',
      'Persistent numbness, tingling, or limb weakness',
      'Progressive walking discomfort relieved only by sitting or leaning forward',
    ],
    facilitiesNote: 'Supported by in-house X-Ray imaging and spine physiotherapy.',
    imageUrl: '/images/services/spine-surgery.jpg',
    imageAlt: 'Clean spinal anatomy radiographic view',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 6,
    isFeatured: false,
  },
  {
    id: 7,
    slug: 'hip-knee-replacement',
    title: 'Hip & Knee Replacement',
    subtitle: 'Fellowship-Trained Joint Replacement Care',
    shortDescription:
      'Specialist joint replacement consultation, pre-operative planning, and post-replacement mobility follow-up led by fellowship-trained orthopaedic expertise.',
    overview:
      'Hip & Knee Replacement care is led by Consultant Orthopaedic Surgeon Dr. KSK Meeran Hussain (Fellowship in Joint Replacements – DePuy Synthes), guiding patients with advanced joint arthritis through thorough evaluation, conservative alternatives, surgical counselling, and post-operative recovery.',
    whatItInvolves: [
      'Detailed hip and knee functional and weight-bearing radiograph evaluation',
      'Discussion of non-surgical options vs. joint replacement timing',
      'Pre-operative medical fitness coordination with General Medicine',
      'Post-replacement gait training and rehabilitation follow-up',
    ],
    whenToSeekCare: [
      'Severe hip or knee arthritis limiting walking, stairs, or sleep despite conservative care',
      'Progressive joint deformity or stiffness restricting daily independence',
      'Need for a structured second opinion or post-replacement follow-up',
    ],
    facilitiesNote: 'Coordinated with Diagnostic Services and Physiotherapy.',
    imageUrl: '/images/services/hip-knee-replacement.jpg',
    imageAlt: 'Lower-limb hip, knee, and ankle skeletal alignment radiograph',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 7,
    isFeatured: true,
  },
  {
    id: 8,
    slug: 'diagnostic-services',
    title: 'Diagnostic Services',
    subtitle: 'ECG • X-Ray • Blood Test • Bone Density Scan',
    shortDescription:
      'Convenient outpatient diagnostic support including ECG, X-Ray, Blood Tests, and Bone Density Scan for timely clinical evaluation.',
    overview:
      'Diagnostic Services at K.S.K Orthocare Clinic bring essential outpatient investigations together—covering ECG, X-Ray, Blood Tests, and Bone Density Scan—to help clinicians evaluate musculoskeletal, cardiac, and metabolic health promptly.',
    whatItInvolves: [
      'ECG (Electrocardiogram) for baseline cardiac rhythm evaluation',
      'Digital X-Ray imaging for fractures, joints, and spine alignment',
      'Routine and targeted Blood Tests for metabolic and arthritis screening',
      'Bone Density Scan coordination for osteoporosis assessment',
    ],
    whenToSeekCare: [
      'Following acute bone or joint injury requiring immediate X-ray review',
      'During preventive cardiac, diabetes, or thyroid checkups',
      'When screening for osteopenia or osteoporosis risk',
    ],
    facilitiesNote: 'Includes in-house X-Ray suite and outpatient ECG screening support.',
    imageUrl: '/images/services/diagnostic-services.jpg',
    imageAlt: 'Clinical diagnostic workstation with stethoscope and assessment tools',
    linkedDepartmentId: 1,
    linkedDepartmentSlug: 'general-physician',
    displayOrder: 8,
    isFeatured: true,
  },
  {
    id: 9,
    slug: 'general-medicine',
    title: 'General Medicine',
    subtitle: 'Adult Primary Care & Chronic Condition Management',
    shortDescription:
      'Comprehensive outpatient physician consultations for fevers, infections, blood pressure, diabetes monitoring, and preventive adult care.',
    overview:
      'General Medicine provides attentive primary care for adults across acute illnesses, chronic metabolic conditions, and preventive health reviews, coordinated with Consultant Physician Dr. Fathima Afshan H.S (MBBS, MD – CMC Vellore).',
    whatItInvolves: [
      'Thorough adult medical history and vital-signs evaluation',
      'Management of fevers, respiratory, and gastrointestinal ailments',
      'Long-term hypertension, diabetes, and thyroid care coordination',
      'Pre-operative medical fitness assessments when needed',
    ],
    whenToSeekCare: [
      'Persistent fever, cough, body ache, or unexplained fatigue',
      'Routine blood pressure, cholesterol, or blood sugar follow-up',
      'Annual preventive adult health review',
    ],
    facilitiesNote: 'Supported by Blood Test and ECG diagnostic services.',
    imageUrl: '/images/services/general-medicine.jpg',
    imageAlt: 'Physician in white coat consulting in General Medicine outpatient clinic',
    linkedDepartmentId: 1,
    linkedDepartmentSlug: 'general-physician',
    displayOrder: 9,
    isFeatured: false,
  },
  {
    id: 10,
    slug: 'pediatric-care',
    title: 'Pediatric Care',
    subtitle: 'Infant, Child & Adolescent Outpatient Care',
    shortDescription:
      'Gentle outpatient medical attention for children—covering acute childhood illnesses, growth monitoring, and family guidance.',
    overview:
      'Pediatric Care supports infants, toddlers, school-aged children, and adolescents with calm, family-centred outpatient evaluations for seasonal illnesses, nutritional guidance, and routine developmental tracking.',
    whatItInvolves: [
      'Evaluation of childhood fevers, coughs, ear discomfort, and infections',
      'Height, weight, and developmental milestone tracking',
      'Childhood nutrition and hydration counselling for parents',
      'Coordination for pediatric orthopaedic or injury assessments when needed',
    ],
    whenToSeekCare: [
      'Childhood fever, persistent cough, poor appetite, or lethargy',
      'Routine growth checkups or school-health medical reviews',
      'Minor childhood falls or limb discomfort',
    ],
    facilitiesNote: 'Family-friendly outpatient waiting and consultation suites.',
    imageUrl: '/images/services/pediatric-care.jpg',
    imageAlt: 'Clinician gently examining a young child with a parent present',
    linkedDepartmentId: 2,
    linkedDepartmentSlug: 'pediatrics',
    displayOrder: 10,
    isFeatured: false,
  },
  {
    id: 11,
    slug: 'geriatric-care',
    title: 'Geriatric Care',
    subtitle: 'Senior Mobility, Bone & Chronic Health Support',
    shortDescription:
      'Dedicated outpatient care for older adults addressing joint mobility, bone strength, medication review, and healthy aging.',
    overview:
      'Geriatric Care combines compassionate General Medicine and Orthopaedic awareness to help senior citizens maintain independence, manage multiple chronic conditions safely, and lower fall and fracture risks.',
    whatItInvolves: [
      'Comprehensive review of ongoing medications and chronic conditions',
      'Osteoporosis, balance, and fall-risk evaluation',
      'Age-adapted arthritis pain and mobility support',
      'Blood pressure, glucose, and cardiac follow-up coordination',
    ],
    whenToSeekCare: [
      'Increasing joint stiffness, unsteadiness, or fear of falling',
      'Routine review of multiple daily prescriptions',
      'Changes in appetite, energy, or sleep among older family members',
    ],
    facilitiesNote: 'Accessible clinic spaces and home visit options for seniors.',
    imageUrl: '/images/services/geriatric-care.jpg',
    imageAlt: 'Healthcare professional smiling and consulting with a senior patient',
    linkedDepartmentId: 1,
    linkedDepartmentSlug: 'general-physician',
    displayOrder: 11,
    isFeatured: false,
  },
  {
    id: 12,
    slug: 'home-visit-consultation',
    title: 'Home Visit Consultation',
    subtitle: 'Doctor & Rehab Support at Home',
    shortDescription:
      'Coordinated home-based medical consultation for elderly, bedbound, or post-trauma patients unable to travel to the clinic easily.',
    overview:
      'Home Visit Consultation extends K.S.K Orthocare Clinic’s outpatient care to patients at home—supporting senior citizens, post-fracture patients, and individuals with limited mobility when clinic travel is challenging.',
    whatItInvolves: [
      'In-home medical assessment and vital-signs evaluation',
      'Post-injury or post-surgical wound and recovery checkups',
      'Medication review and caregiver guidance in the home environment',
      'Coordination of diagnostic sample collection or follow-up visits',
    ],
    whenToSeekCare: [
      'Elderly or mobility-restricted patients needing medical follow-up at home',
      'Early post-fracture or post-operative care when transport is difficult',
      'Caregiver support and routine medical review at home',
    ],
    facilitiesNote: 'Coordinated directly by calling the clinic desk at 97914 86151.',
    imageUrl: '/images/services/home-visit.jpg',
    imageAlt: 'Healthcare professional providing compassionate home visit care',
    linkedDepartmentId: 1,
    linkedDepartmentSlug: 'general-physician',
    displayOrder: 12,
    isFeatured: false,
  },
  {
    id: 13,
    slug: 'ambulance-services',
    title: 'Ambulance Services',
    subtitle: 'Patient Transport & Trauma Transfer Support',
    shortDescription:
      'Coordinated ambulance support for safe patient transport during acute orthopaedic trauma or urgent medical transfer needs.',
    overview:
      'Our Ambulance Services coordinate safe, timely patient transport for individuals experiencing acute fractures, mobility emergencies, or needing assisted transfer between home and healthcare facilities.',
    whatItInvolves: [
      'Safe stretcher and immobilization-conscious patient transport',
      'Direct coordination with the clinic desk at 97914 86151',
      'Assisted transfer for non-ambulatory or post-trauma patients',
    ],
    whenToSeekCare: [
      'Acute injury or severe pain preventing seated vehicle transport',
      'Assisted hospital or clinic transfer for bedbound patients',
    ],
    facilitiesNote: 'Call 97914 86151 for direct clinic ambulance coordination.',
    imageUrl: '/images/services/ambulance-services.jpg',
    imageAlt: 'Medical ambulance vehicle ready for urgent patient transport',
    linkedDepartmentId: 8,
    linkedDepartmentSlug: 'orthopedics',
    displayOrder: 13,
    isFeatured: false,
  },
];

export function getOfficialServiceBySlug(slug: string | undefined): MedicalServiceItem | undefined {
  if (!slug) return undefined;
  const normalized =
    slug === 'rheumatoid-arthritis-management' ? 'rheumatoid-arthritis' : slug;
  return OFFICIAL_SERVICES.find((s) => s.slug === normalized);
}
