export type DepartmentIconKey =
  | 'stethoscope'
  | 'baby'
  | 'heartPulse'
  | 'sparkles'
  | 'smile'
  | 'ear'
  | 'eye'
  | 'bone'
  | 'brain'
  | 'activity'
  | 'droplets'
  | 'dumbbell'
  | 'utensils'
  | 'apple';

export interface Department {
  id: number;
  slug: string;
  name: string;
  shortTitle: string;
  category: 'Primary & Family Care' | 'Orthopaedic & Rehab' | 'Medical & Surgical Specialties' | 'Preventive & Lifestyle Care';
  icon: DepartmentIconKey;
  tagline: string;
  shortDescription: string;
  overview: string;
  clinicalFocus: string[];
  conditionsManaged: string[];
  diagnosticApproach: string[];
  visitPreparation: string[];
  relatedSlugs: string[];
  featured?: boolean;
}

export const DEPARTMENTS: Department[] = [
  {
    id: 1,
    slug: 'general-physician',
    name: 'General Physician',
    shortTitle: 'General Medicine',
    category: 'Primary & Family Care',
    icon: 'stethoscope',
    tagline: 'Comprehensive adult primary care, acute illness management, and chronic disease coordination.',
    shortDescription:
      'Primary outpatient evaluation for fevers, infections, blood pressure, diabetes screening, and preventive adult health checkups.',
    overview:
      'The General Physician department serves as the foundational first point of medical evaluation at K.S.K Orthocare Clinic. Our primary care approach focuses on accurate clinical assessment, timely management of acute infections and systemic symptoms, and structured long-term monitoring for chronic adult conditions.',
    clinicalFocus: [
      'Comprehensive outpatient medical assessment and history review',
      'Acute febrile illness, respiratory, and gastrointestinal evaluation',
      'Hypertension, lipid, and metabolic risk monitoring',
      'Coordinated specialist referrals across clinic departments',
    ],
    conditionsManaged: [
      'Seasonal viral fevers and respiratory tract infections',
      'Essential hypertension and adult metabolic concerns',
      'Gastritis, dehydration, and general fatigue',
      'Preventive adult health screening and baseline checkups',
    ],
    diagnosticApproach: [
      'Vital-signs profiling (blood pressure, pulse oximetry, temperature)',
      'Targeted laboratory panel guidance and medication reconciliation',
      'Cross-specialty clinical coordination with Cardiology and Endocrinology',
    ],
    visitPreparation: [
      'Bring recent blood test reports and any ongoing medication strips',
      'Note symptom duration, fever charts, or blood pressure logs if maintained',
    ],
    relatedSlugs: ['cardiology', 'endocrinology', 'nutrition'],
  },
  {
    id: 2,
    slug: 'pediatrics',
    name: 'Pediatrics',
    shortTitle: 'Pediatrics',
    category: 'Primary & Family Care',
    icon: 'baby',
    tagline: 'Gentle, attentive outpatient healthcare for infants, children, and adolescents.',
    shortDescription:
      'Child wellness monitoring, growth and developmental tracking, acute pediatric illness care, and family-centred guidance.',
    overview:
      'The Pediatrics department provides calm, family-friendly outpatient medical care tailored to infants, toddlers, school-aged children, and adolescents in Avadi and surrounding neighbourhoods. Clinical consultations prioritize clear communication with parents and careful monitoring of childhood milestones.',
    clinicalFocus: [
      'Infant, child, and adolescent growth and developmental tracking',
      'Evaluation of childhood fevers, coughs, and ear or throat discomfort',
      'Childhood nutrition and hydration counseling with Dietetics support',
      'Preventive pediatric health review and school-age wellness checks',
    ],
    conditionsManaged: [
      'Pediatric respiratory infections and seasonal allergies',
      'Childhood gastrointestinal upsets and nutritional deficiencies',
      'Growth monitoring and adolescent health concerns',
      'Common pediatric skin rashes and minor acute ailments',
    ],
    diagnosticApproach: [
      'Age-calibrated growth chart and BMI-for-age assessment',
      'Gentle physical examination designed to keep children comfortable',
      'Integrated referrals to ENT, Ophthalmology, or Nutrition when required',
    ],
    visitPreparation: [
      'Carry the child’s immunization book and prior pediatric growth records',
      'Keep a note of recent feeding patterns, fever readings, or allergies',
    ],
    relatedSlugs: ['ent', 'nutrition', 'general-physician'],
  },
  {
    id: 3,
    slug: 'gynecology',
    name: 'Gynecology',
    shortTitle: 'Gynecology',
    category: 'Medical & Surgical Specialties',
    icon: 'heartPulse',
    tagline: 'Dedicated women’s healthcare across reproductive, preventive, and menopausal stages.',
    shortDescription:
      'Private outpatient consultations for menstrual health, hormonal balance, preventive screenings, and maternal wellness guidance.',
    overview:
      'Our Gynecology department offers respectful, confidential outpatient care addressing women’s health across every life stage—from adolescence and reproductive years to perimenopause and beyond. Emphasis is placed on preventive awareness, clear clinical counselling, and coordinated endocrine or nutritional support.',
    clinicalFocus: [
      'Menstrual cycle evaluation and pelvic health consultations',
      'PCOS and hormonal balance assessment with Endocrinology coordination',
      'Preconception counselling and routine women’s wellness checks',
      'Perimenopausal and bone-health awareness with Orthopedics support',
    ],
    conditionsManaged: [
      'Irregular menstrual cycles and dysmenorrhea',
      'Polycystic ovary syndrome (PCOS) outpatient management',
      'Reproductive tract infections and pelvic discomfort',
      'Menopausal transition symptoms and nutritional deficiency screening',
    ],
    diagnosticApproach: [
      'Structured clinical history and confidential outpatient examination',
      'Hormonal and ultrasound investigation guidance',
      'Collaborative care pathways with Endocrinology and Dietetics',
    ],
    visitPreparation: [
      'Record dates of recent menstrual cycles and prior ultrasound reports',
      'Bring lists of hormonal or iron/calcium supplements currently in use',
    ],
    relatedSlugs: ['endocrinology', 'dietetics', 'orthopedics'],
  },
  {
    id: 4,
    slug: 'dermatology',
    name: 'Dermatology',
    shortTitle: 'Dermatology',
    category: 'Medical & Surgical Specialties',
    icon: 'sparkles',
    tagline: 'Clinical diagnosis and medical care for skin, hair, and nail conditions.',
    shortDescription:
      'Evidence-based evaluation for allergies, eczema, acne, fungal infections, hair loss, and chronic skin disorders.',
    overview:
      'The Dermatology department addresses acute and chronic disorders of the skin, hair, and nails through disciplined clinical examination. Rather than one-size-fits-all regimens, consultations focus on identifying underlying triggers, skin barrier restoration, and safe long-term management.',
    clinicalFocus: [
      'Inflammatory and allergic skin disorder management',
      'Diagnosis of bacterial, viral, and fungal skin or nail infections',
      'Clinical evaluation of hair fall, scalp health, and pigmentation',
      'Chronic dermatological care coordinated with systemic health',
    ],
    conditionsManaged: [
      'Eczema, atopic dermatitis, and contact allergies',
      'Acne vulgaris, rosacea, and post-inflammatory marks',
      'Superficial fungal infections, urticaria, and psoriasis',
      'Alopecia, dandruff, and nail dystrophy',
    ],
    diagnosticApproach: [
      'Detailed visual skin, scalp, and nail examination',
      'Allergy trigger review and systemic metabolic screening when indicated',
      'Clear topical and medical regimen instructions for home care',
    ],
    visitPreparation: [
      'Bring photographs of flare-ups if symptoms fluctuate between visits',
      'List all skincare products, creams, or prescriptions recently applied',
    ],
    relatedSlugs: ['general-physician', 'endocrinology', 'nutrition'],
  },
  {
    id: 5,
    slug: 'dentistry',
    name: 'Dentistry',
    shortTitle: 'Dentistry',
    category: 'Medical & Surgical Specialties',
    icon: 'smile',
    tagline: 'Preventive, restorative, and family oral healthcare in a sterile clinical setting.',
    shortDescription:
      'Comprehensive dental checkups, cavity management, scaling, gum care, and preventive oral hygiene counselling.',
    overview:
      'The Dentistry department delivers structured preventive and restorative oral care for adults and children. With rigorous sterilization standards and patient-centred care, consultations address toothache, periodontal health, restorative needs, and long-term dental hygiene.',
    clinicalFocus: [
      'Routine oral examinations and preventive dental hygiene counselling',
      'Management of dental caries, sensitivity, and acute toothache',
      'Periodontal (gum) evaluation and professional scaling support',
      'Restorative dental planning and pediatric oral health checks',
    ],
    conditionsManaged: [
      'Dental caries (cavities) and enamel sensitivity',
      'Gingivitis, bleeding gums, and periodontal inflammation',
      'Impacted or symptomatic wisdom teeth assessment',
      'Oral mucosal ulcers and bite alignment concerns',
    ],
    diagnosticApproach: [
      'Thorough intraoral and periodontal examination',
      'Dental imaging guidance when root or bone assessment is needed',
      'Medical clearance coordination for patients with cardiac or diabetic history',
    ],
    visitPreparation: [
      'Inform the clinician of diabetes, hypertension, or blood-thinning medications',
      'Bring any previous dental X-rays or orthodontic records',
    ],
    relatedSlugs: ['ent', 'pediatrics', 'general-physician'],
  },
  {
    id: 6,
    slug: 'ent',
    name: 'ENT',
    shortTitle: 'ENT (Ear, Nose & Throat)',
    category: 'Medical & Surgical Specialties',
    icon: 'ear',
    tagline: 'Focused outpatient evaluation for ear, sinus, throat, and balance disorders.',
    shortDescription:
      'Diagnosis and medical care for sinusitis, ear infections, hearing concerns, tonsillitis, allergies, and vertigo.',
    overview:
      'Our ENT (Otorhinolaryngology) department evaluates conditions affecting the ear, nose, sinuses, throat, and upper airway across both pediatric and adult patients. Consultations emphasize accurate anatomical assessment and targeted medical relief.',
    clinicalFocus: [
      'Ear pain, earwax impaction, and middle-ear infection evaluation',
      'Nasal allergy, chronic sinusitis, and breathing obstruction care',
      'Throat pain, tonsillitis, and voice hoarseness assessment',
      'Vertigo and balance-related outpatient workup',
    ],
    conditionsManaged: [
      'Acute and chronic otitis media or externa',
      'Allergic rhinitis and recurrent sinusitis',
      'Tonsillitis, pharyngitis, and vocal strain',
      'Tinnitus, hearing reduction screening, and positional vertigo',
    ],
    diagnosticApproach: [
      'Focused otoscopic, nasal, and oropharyngeal clinical examination',
      'Coordination for audiometry or sinus imaging where indicated',
      'Allergy management aligned with General Medicine and Pediatrics',
    ],
    visitPreparation: [
      'Bring prior audiograms, sinus scans, or ENT prescriptions',
      'Avoid using unprescribed ear drops immediately prior to examination',
    ],
    relatedSlugs: ['pediatrics', 'general-physician', 'dentistry'],
  },
  {
    id: 7,
    slug: 'ophthalmology',
    name: 'Ophthalmology',
    shortTitle: 'Ophthalmology',
    category: 'Medical & Surgical Specialties',
    icon: 'eye',
    tagline: 'Preventive vision screening, eye health evaluations, and ocular disease monitoring.',
    shortDescription:
      'Clinical eye checkups for vision changes, dry eyes, eye infections, diabetic eye screening, and cataract evaluation.',
    overview:
      'The Ophthalmology department provides structured outpatient vision and eye health care for patients of all ages. From refractive screening and ocular surface comfort to diabetic and hypertensive retinal monitoring, the focus is preserving clear, healthy vision.',
    clinicalFocus: [
      'Comprehensive visual acuity and ocular health evaluation',
      'Evaluation of eye redness, irritation, dryness, and digital eye strain',
      'Diabetic and hypertensive retinopathy screening coordination',
      'Early cataract and glaucoma risk screening',
    ],
    conditionsManaged: [
      'Refractive errors and visual fatigue',
      'Dry eye syndrome and allergic conjunctivitis',
      'Cataract assessment and age-related vision changes',
      'Systemic eye monitoring for diabetes and hypertension',
    ],
    diagnosticApproach: [
      'Visual acuity testing and anterior-segment eye examination',
      'Intraocular pressure and fundus screening guidance',
      'Coordinated systemic follow-up with Endocrinology and General Medicine',
    ],
    visitPreparation: [
      'Bring your current eyeglasses or contact lens prescription',
      'Carry recent blood sugar or HbA1c reports if visiting for diabetic eye checkups',
    ],
    relatedSlugs: ['endocrinology', 'pediatrics', 'general-physician'],
  },
  {
    id: 8,
    slug: 'orthopedics',
    name: 'Orthopedics',
    shortTitle: 'Orthopedics',
    category: 'Orthopaedic & Rehab',
    icon: 'bone',
    tagline: 'Flagship bone, joint, spine, sports injury, and musculoskeletal fracture care.',
    shortDescription:
      'Specialized evaluation and management for joint pain, fractures, back and neck disorders, arthritis, and sports injuries.',
    overview:
      'As the core clinical pillar of K.S.K Orthocare Clinic, the Orthopedics department delivers focused musculoskeletal care for acute injuries, degenerative joint conditions, spine pain, and post-trauma recovery. Every patient benefits from close integration with our in-house Physiotherapy unit for structured functional restoration.',
    clinicalFocus: [
      'Fracture, sprain, and acute musculoskeletal trauma assessment',
      'Osteoarthritis and chronic knee, hip, and shoulder pain management',
      'Cervical and lumbar spine evaluation and posture guidance',
      'Sports injury care, tendonitis management, and post-operative follow-up',
    ],
    conditionsManaged: [
      'Osteoarthritis, rheumatoid joint pain, and degenerative joint wear',
      'Upper and lower limb fractures, dislocations, and ligament sprains',
      'Low back pain, sciatica, and cervical spondylosis',
      'Frozen shoulder, plantar fasciitis, and repetitive strain injuries',
    ],
    diagnosticApproach: [
      'Detailed orthopaedic physical and biomechanical joint examination',
      'Review of digital X-rays, MRI scans, and bone mineral density studies',
      'Seamless handoff to Physiotherapy for guided mobility and strengthening',
    ],
    visitPreparation: [
      'Bring all existing X-ray films, MRI/CT scans, and prior orthopaedic notes',
      'Wear comfortable clothing allowing easy joint examination',
    ],
    relatedSlugs: ['physiotherapy', 'general-physician', 'nutrition'],
    featured: true,
  },
  {
    id: 9,
    slug: 'psychiatry',
    name: 'Psychiatry',
    shortTitle: 'Psychiatry',
    category: 'Medical & Surgical Specialties',
    icon: 'brain',
    tagline: 'Compassionate, confidential mental health assessment and clinical support.',
    shortDescription:
      'Respectful outpatient care for stress, anxiety, depression, sleep disturbances, and holistic emotional well-being.',
    overview:
      'The Psychiatry department provides a confidential, non-judgmental space for individuals and families seeking support for emotional, behavioural, and sleep-related health concerns. Consultations emphasize clinical clarity, respectful listening, and practical care planning.',
    clinicalFocus: [
      'Clinical evaluation of mood, anxiety, and stress-related conditions',
      'Sleep disorder and chronic fatigue behavioral assessment',
      'Adolescent, adult, and geriatric mental wellness guidance',
      'Coordinated support for chronic pain and lifestyle adjustment',
    ],
    conditionsManaged: [
      'Generalized anxiety, panic episodes, and workplace or academic stress',
      'Depressive symptoms and mood fluctuations',
      'Insomnia and disrupted sleep-wake patterns',
      'Psychosomatic discomfort and caregiver burnout',
    ],
    diagnosticApproach: [
      'Private, unhurried psychiatric clinical interview',
      'Screening to rule out overlapping thyroid or metabolic factors',
      'Structured follow-up plan tailored to patient comfort and privacy',
    ],
    visitPreparation: [
      'Bring a record of any current or past psychiatric or neurological prescriptions',
      'A trusted family member may accompany you if preferred',
    ],
    relatedSlugs: ['general-physician', 'endocrinology', 'nutrition'],
  },
  {
    id: 10,
    slug: 'cardiology',
    name: 'Cardiology',
    shortTitle: 'Cardiology',
    category: 'Medical & Surgical Specialties',
    icon: 'activity',
    tagline: 'Preventive and outpatient cardiovascular evaluation for heart and vascular health.',
    shortDescription:
      'Clinical assessment for blood pressure, chest discomfort screening, cholesterol management, and cardiac risk reduction.',
    overview:
      'Our Cardiology department focuses on outpatient cardiovascular assessment, preventive heart health, and long-term management of cardiac risk factors. Close collaboration with General Medicine, Endocrinology, and Dietetics ensures comprehensive cardiometabolic protection.',
    clinicalFocus: [
      'Evaluation of hypertension, palpitations, and exertional breathlessness',
      'Preventive cardiac risk stratification and lipid management',
      'Post-hospitalization outpatient cardiac follow-up and medication review',
      'Pre-procedure cardiac fitness evaluation when required',
    ],
    conditionsManaged: [
      'Resistant or newly diagnosed hypertension',
      'Dyslipidemia and elevated cardiovascular risk profiles',
      'Stable ischemic heart disease outpatient follow-up',
      'Palpitations and benign vs. clinical arrhythmia screening',
    ],
    diagnosticApproach: [
      'Comprehensive cardiovascular physical examination and blood pressure profiling',
      'Guidance for ECG, echocardiography, and lipid/metabolic testing',
      'Lifestyle and heart-healthy dietary coordination with Dietetics',
    ],
    visitPreparation: [
      'Carry previous ECG strips, echocardiogram reports, and discharge summaries',
      'Bring an accurate list of blood pressure, cholesterol, or cardiac medications',
    ],
    relatedSlugs: ['general-physician', 'endocrinology', 'dietetics'],
  },
  {
    id: 11,
    slug: 'endocrinology',
    name: 'Endocrinology',
    shortTitle: 'Endocrinology',
    category: 'Medical & Surgical Specialties',
    icon: 'droplets',
    tagline: 'Specialized hormonal, thyroid, diabetes, and bone-metabolism management.',
    shortDescription:
      'Structured clinical care for diabetes mellitus, thyroid disorders, PCOS, osteoporosis, and metabolic health.',
    overview:
      'The Endocrinology department provides specialized evaluation and long-term stabilization for hormone and metabolic disorders. By integrating medical management with Dietetics, Nutrition, and Orthopedics (for bone health), patients receive unified care for complex endocrine needs.',
    clinicalFocus: [
      'Type 1 and Type 2 diabetes glycemic management and complication prevention',
      'Hypothyroidism, hyperthyroidism, and thyroid nodule evaluation',
      'Calcium, Vitamin D, and osteoporosis bone-metabolism care',
      'Metabolic syndrome and hormonal weight management',
    ],
    conditionsManaged: [
      'Diabetes mellitus and pre-diabetes',
      'Thyroid gland dysfunction and autoimmune thyroiditis',
      'Osteopenia, osteoporosis, and parathyroid imbalances',
      'PCOS-associated insulin resistance and adrenal/pituitary screening',
    ],
    diagnosticApproach: [
      'Review of HbA1c, fasting/post-meal glucose logs, and thyroid panels',
      'Bone health coordination with Orthopedics for fracture risk reduction',
      'Personalized meal-timing and glycemic guidance with Dietetics',
    ],
    visitPreparation: [
      'Bring recent HbA1c, thyroid profile (TSH, T3, T4), and Vitamin D lab reports',
      'Carry your home glucometer logbook if you monitor blood sugar regularly',
    ],
    relatedSlugs: ['dietetics', 'orthopedics', 'cardiology'],
  },
  {
    id: 12,
    slug: 'physiotherapy',
    name: 'Physiotherapy',
    shortTitle: 'Physiotherapy',
    category: 'Orthopaedic & Rehab',
    icon: 'dumbbell',
    tagline: 'Evidence-based physical rehabilitation, pain relief, and functional mobility recovery.',
    shortDescription:
      'Guided exercise therapy, post-fracture mobilization, spine posture rehabilitation, and joint strengthening.',
    overview:
      'Working hand-in-hand with our Orthopedics department, the Physiotherapy unit helps patients restore strength, joint range of motion, balance, and pain-free daily function. Every rehabilitation plan is calibrated to individual injury stages and physical tolerance.',
    clinicalFocus: [
      'Post-fracture and post-immobilization joint mobilization',
      'Neck, back, and ergonomic posture rehabilitation programs',
      'Knee osteoarthritis strengthening and gait retraining',
      'Sports injury recovery and neuromuscular conditioning',
    ],
    conditionsManaged: [
      'Post-cast stiffness and post-surgical joint recovery',
      'Chronic mechanical low back pain and neck stiffness',
      'Shoulder impingement, frozen shoulder, and tendonitis',
      'Balance impairment and age-related mobility decline',
    ],
    diagnosticApproach: [
      'Functional range-of-motion, posture, and muscle-strength assessment',
      'Direct coordination with orthopaedic imaging and medical guidance',
      'Structured home-exercise progression sheets for sustained recovery',
    ],
    visitPreparation: [
      'Wear loose, comfortable attire suitable for movement and joint testing',
      'Bring orthopaedic notes or recent X-ray/MRI summaries',
    ],
    relatedSlugs: ['orthopedics', 'general-physician', 'nutrition'],
    featured: true,
  },
  {
    id: 13,
    slug: 'dietetics',
    name: 'Dietetics',
    shortTitle: 'Dietetics',
    category: 'Preventive & Lifestyle Care',
    icon: 'utensils',
    tagline: 'Clinical medical nutrition therapy tailored to diagnosed health conditions.',
    shortDescription:
      'Therapeutic meal planning for diabetes, cardiac health, renal care, weight management, and post-recovery support.',
    overview:
      'The Dietetics department translates medical diagnoses into practical, culturally familiar South Indian and family-friendly therapeutic meal plans. Consultations focus on clinical nutrition therapy that supports blood sugar stability, heart protection, and recovery.',
    clinicalFocus: [
      'Medical nutrition therapy for diabetes and gestational glycemic control',
      'Low-sodium and lipid-lowering cardiac dietary planning',
      'Anti-inflammatory and weight-offloading plans for joint osteoarthritis',
      'Clinical dietary support for gastrointestinal and renal conditions',
    ],
    conditionsManaged: [
      'Type 2 diabetes and insulin resistance dietary control',
      'Hypertension and hyperlipidemia dietary management',
      'Joint-protective weight reduction for knee and spine relief',
      'PCOS, fatty liver, and digestive sensitivity meal structuring',
    ],
    diagnosticApproach: [
      'Detailed 24-hour dietary recall and lifestyle schedule review',
      'Anthropometric and body-composition baseline assessment',
      'Alignment with laboratory values from Endocrinology and Cardiology',
    ],
    visitPreparation: [
      'Bring recent blood sugar, lipid profile, and kidney/liver function tests',
      'Keep a brief 2-day note of typical meal timings and portions',
    ],
    relatedSlugs: ['nutrition', 'endocrinology', 'cardiology'],
  },
  {
    id: 14,
    slug: 'nutrition',
    name: 'Nutrition',
    shortTitle: 'Nutrition',
    category: 'Preventive & Lifestyle Care',
    icon: 'apple',
    tagline: 'Preventive nutritional counselling for bone strength, immunity, and life-stage wellness.',
    shortDescription:
      'Balanced nutrition guidance for bone & joint recovery, childhood growth, women’s wellness, and healthy aging.',
    overview:
      'The Nutrition department complements clinical Dietetics by focusing on preventive nourishment, micronutrient adequacy, and sustainable lifestyle habits across every age group. Special attention is given to protein, calcium, and Vitamin D adequacy for orthopaedic healing and lifelong vitality.',
    clinicalFocus: [
      'Bone-healing nutrition (protein, calcium, Vitamin D) for orthopaedic patients',
      'Pediatric and adolescent growth-stage balanced nutrition',
      'Maternal, postpartum, and senior vitality nutritional planning',
      'Everyday sustainable eating habits for preventive family wellness',
    ],
    conditionsManaged: [
      'Vitamin D, calcium, iron, and B12 nutritional insufficiency',
      'Post-fracture and post-illness nutritional recovery',
      'Underweight, fatigue, and pediatric picky-eating patterns',
      'Healthy aging and sarcopenia prevention',
    ],
    diagnosticApproach: [
      'Nutritional adequacy and micronutrient intake assessment',
      'Practical grocery, portion, and hydration habit coaching',
      'Integrated care with Orthopedics, Pediatrics, and Gynecology',
    ],
    visitPreparation: [
      'Bring any current vitamin/mineral supplement labels and recent lab work',
      'Share dietary preferences (vegetarian, vegan, or regional food habits)',
    ],
    relatedSlugs: ['dietetics', 'orthopedics', 'pediatrics'],
  },
];

export function getDepartmentBySlug(slug: string | undefined): Department | undefined {
  return DEPARTMENTS.find((dept) => dept.slug === slug);
}

export function getRelatedDepartments(slugs: string[]): Department[] {
  return slugs
    .map((slug) => DEPARTMENTS.find((dept) => dept.slug === slug))
    .filter((dept): dept is Department => Boolean(dept));
}
