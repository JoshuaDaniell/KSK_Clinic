import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { Client } from 'pg';
import { env } from '../config/env.js';
import { SEED_30_BLOG_POSTS } from './seedBlogs.js';
import {
  OFFICIAL_DOCTORS_SEED,
  OFFICIAL_SERVICES_SEED,
  OFFICIAL_YOUTUBE_VIDEOS_SEED,
} from './seedOfficialData.js';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SEED_DEPARTMENTS = [
  {
    slug: 'general-physician',
    name: 'General Physician',
    short_title: 'General Medicine',
    category: 'Primary & Family Care',
    tagline: 'Comprehensive adult primary care, acute illness management, and chronic disease coordination.',
    display_order: 1,
  },
  {
    slug: 'pediatrics',
    name: 'Pediatrics',
    short_title: 'Pediatrics',
    category: 'Primary & Family Care',
    tagline: 'Gentle, attentive outpatient healthcare for infants, children, and adolescents.',
    display_order: 2,
  },
  {
    slug: 'gynecology',
    name: 'Gynecology',
    short_title: 'Gynecology',
    category: 'Medical & Surgical Specialties',
    tagline: 'Dedicated women’s healthcare across reproductive, preventive, and menopausal stages.',
    display_order: 3,
  },
  {
    slug: 'dermatology',
    name: 'Dermatology',
    short_title: 'Dermatology',
    category: 'Medical & Surgical Specialties',
    tagline: 'Clinical diagnosis and medical care for skin, hair, and nail conditions.',
    display_order: 4,
  },
  {
    slug: 'dentistry',
    name: 'Dentistry',
    short_title: 'Dentistry',
    category: 'Medical & Surgical Specialties',
    tagline: 'Preventive, restorative, and family oral healthcare in a sterile clinical setting.',
    display_order: 5,
  },
  {
    slug: 'ent',
    name: 'ENT',
    short_title: 'ENT (Ear, Nose & Throat)',
    category: 'Medical & Surgical Specialties',
    tagline: 'Focused outpatient evaluation for ear, sinus, throat, and balance disorders.',
    display_order: 6,
  },
  {
    slug: 'ophthalmology',
    name: 'Ophthalmology',
    short_title: 'Ophthalmology',
    category: 'Medical & Surgical Specialties',
    tagline: 'Preventive vision screening, eye health evaluations, and ocular disease monitoring.',
    display_order: 7,
  },
  {
    slug: 'orthopedics',
    name: 'Orthopedics',
    short_title: 'Orthopedics',
    category: 'Orthopaedic & Rehab',
    tagline: 'Flagship bone, joint, spine, sports injury, and musculoskeletal fracture care.',
    display_order: 8,
  },
  {
    slug: 'psychiatry',
    name: 'Psychiatry',
    short_title: 'Psychiatry',
    category: 'Medical & Surgical Specialties',
    tagline: 'Compassionate, confidential mental health assessment and clinical support.',
    display_order: 9,
  },
  {
    slug: 'cardiology',
    name: 'Cardiology',
    short_title: 'Cardiology',
    category: 'Medical & Surgical Specialties',
    tagline: 'Preventive and outpatient cardiovascular evaluation for heart and vascular health.',
    display_order: 10,
  },
  {
    slug: 'endocrinology',
    name: 'Endocrinology',
    short_title: 'Endocrinology',
    category: 'Medical & Surgical Specialties',
    tagline: 'Specialized hormonal, thyroid, diabetes, and bone-metabolism management.',
    display_order: 11,
  },
  {
    slug: 'physiotherapy',
    name: 'Physiotherapy',
    short_title: 'Physiotherapy',
    category: 'Orthopaedic & Rehab',
    tagline: 'Evidence-based physical rehabilitation, pain relief, and functional mobility recovery.',
    display_order: 12,
  },
  {
    slug: 'dietetics',
    name: 'Dietetics',
    short_title: 'Dietetics',
    category: 'Preventive & Lifestyle Care',
    tagline: 'Clinical medical nutrition therapy tailored to diagnosed health conditions.',
    display_order: 13,
  },
  {
    slug: 'nutrition',
    name: 'Nutrition',
    short_title: 'Nutrition',
    category: 'Preventive & Lifestyle Care',
    tagline: 'Preventive nutritional counselling for bone strength, immunity, and life-stage wellness.',
    display_order: 14,
  },
];

const SEED_BLOG_CATEGORIES = [
  { slug: 'orthopaedic-care', name: 'Orthopaedic Care', display_order: 1 },
  { slug: 'bone-joint-health', name: 'Bone & Joint Health', display_order: 2 },
  { slug: 'childrens-health', name: "Children's Health", display_order: 3 },
  { slug: 'womens-health', name: "Women's Health", display_order: 4 },
  { slug: 'skin-dermatology', name: 'Skin & Dermatology', display_order: 5 },
  { slug: 'dental-care', name: 'Dental Care', display_order: 6 },
  { slug: 'heart-health', name: 'Heart Health', display_order: 7 },
  { slug: 'nutrition-wellness', name: 'Nutrition & Wellness', display_order: 8 },
  { slug: 'physiotherapy', name: 'Physiotherapy', display_order: 9 },
  { slug: 'general-healthcare', name: 'General Healthcare', display_order: 10 },
];

const SEED_GALLERY_IMAGES = [
  {
    image_url: '/images/clinic/clinic-emblem-wall.jpg',
    title: 'K.S.K Orthocare Clinic Crest & Philosophy Wall',
    caption: 'Clinic reception feature wall displaying the K.S.K Orthocare emblem and "Movement Is Medicine" ethos.',
    alt_text: 'K.S.K Orthocare Clinic emblem and Movement Is Medicine wall at Avadi clinic',
    category: 'Clinic Infrastructure',
    display_order: 1,
  },
  {
    image_url: '/images/clinic/clinic-consultation.jpg',
    title: 'Orthopaedic & Specialist Consultation Suite',
    caption: 'Outpatient consultation room equipped with anatomical spine and knee joint models for clear patient education.',
    alt_text: 'Doctor consulting patients across desk with spine and knee joint models at K.S.K Orthocare Clinic',
    category: 'Consultation Rooms',
    display_order: 2,
  },
  {
    image_url: '/images/clinic/clinic-director-desk.jpg',
    title: 'Clinical Leadership Office',
    caption: 'Main specialist office inside K.S.K Orthocare Clinic, Avadi, Chennai.',
    alt_text: 'Clinician seated at desk below K.S.K Orthocare signage',
    category: 'Consultation Rooms',
    display_order: 3,
  },
  {
    image_url: '/images/clinic/clinic-xray-suite.jpg',
    title: 'Digital Radiography & X-Ray Facility',
    caption: 'In-house diagnostic X-ray unit supporting prompt musculoskeletal and fracture imaging.',
    alt_text: 'Medical X-ray diagnostic room at K.S.K Orthocare Clinic',
    category: 'Medical Facilities',
    display_order: 4,
  },
  {
    image_url: '/images/clinic/clinic-observation-ward.jpg',
    title: 'Day-Care & Observation Ward',
    caption: 'Clean three-bed patient observation bay with privacy curtains and bedside support.',
    alt_text: 'Three-bed observation room with blue privacy curtains at K.S.K Orthocare Clinic',
    category: 'Medical Facilities',
    display_order: 5,
  },
  {
    image_url: '/images/clinic/clinic-orthotic-supports.jpg',
    title: 'Orthopaedic Bracing & Support Unit',
    caption: 'Dedicated cabinet housing cervical collars, knee braces, lumbo-sacral supports, and splinting aids.',
    alt_text: 'Orthopaedic supports and bracing cabinet with cervical collars and knee braces',
    category: 'Medical Facilities',
    display_order: 6,
  },
  {
    image_url: '/images/clinic/clinic-inauguration-wall.jpg',
    title: 'Clinic Inauguration & Community Milestone',
    caption: 'Clinic team and community guests marking the establishment of K.S.K Orthocare Clinic.',
    alt_text: 'Clinic inauguration ceremony in front of K.S.K Orthocare logo wall',
    category: 'Clinic Events',
    display_order: 7,
  },
  {
    image_url: '/images/clinic/clinic-award-recognition.jpg',
    title: 'IMA Salem & Medverse Summit Recognition (Sept 2026)',
    caption: 'Dr. K.S.K. Meeran Hussain receiving the Young Medical Professional Achiever Award in Salem.',
    alt_text: 'Award presentation at Medverse Summit and Indian Medical Association Salem',
    category: 'Clinic Events',
    display_order: 8,
  },
  {
    image_url: '/images/clinic/clinic-outreach-camp.jpg',
    title: 'Community Healthcare Outreach Camp',
    caption: 'Clinic team and local leaders participating in a neighbourhood medical outreach initiative.',
    alt_text: 'Community health camp event with clinic medical staff and community members',
    category: 'Clinic Events',
    display_order: 9,
  },
  {
    image_url: '/images/clinic/clinic-ecg-camp.jpg',
    title: 'Preventive Cardiac & ECG Screening Camp',
    caption: 'On-site ECG screening and preventive health awareness checkup during community camp.',
    alt_text: 'ECG screening checkup conducted during community patient awareness camp',
    category: 'Patient Awareness Activities',
    display_order: 10,
  },
];

async function ensureDatabaseExists(): Promise<void> {
  const url = new URL(env.DATABASE_URL);
  const targetDb = url.pathname.replace(/^\//, '');
  if (!targetDb || !/^[a-zA-Z0-9_]+$/.test(targetDb)) {
    throw new Error(`Invalid database name in DATABASE_URL: "${targetDb}"`);
  }

  const testClient = new Client({ connectionString: env.DATABASE_URL });
  try {
    await testClient.connect();
    await testClient.end();
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr.code !== '3D000') {
      throw err;
    }

    url.pathname = '/postgres';
    const adminClient = new Client({ connectionString: url.toString() });
    await adminClient.connect();
    try {
      await adminClient.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`Created PostgreSQL database "${targetDb}".`);
    } finally {
      await adminClient.end();
    }
  }
}

export async function initializeDatabase(): Promise<void> {
  await ensureDatabaseExists();

  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf-8');
  await pool.query(schemaSql);

  for (const dept of SEED_DEPARTMENTS) {
    await pool.query(
      `INSERT INTO departments (slug, name, short_title, category, tagline, display_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         short_title = EXCLUDED.short_title,
         category = EXCLUDED.category,
         tagline = EXCLUDED.tagline,
         display_order = EXCLUDED.display_order`,
      [dept.slug, dept.name, dept.short_title, dept.category, dept.tagline, dept.display_order]
    );
  }

  const passwordHash = await bcrypt.hash(env.ADMIN_DEFAULT_PASSWORD, 12);
  await pool.query(
    `INSERT INTO admin_users (email, full_name, role, password_hash)
     VALUES ($1, $2, 'super_admin', $3)
     ON CONFLICT (email) DO NOTHING`,
    [env.ADMIN_DEFAULT_EMAIL.toLowerCase(), 'Clinic Administrator', passwordHash]
  );

  // Seed 10 Blog Categories
  for (const cat of SEED_BLOG_CATEGORIES) {
    await pool.query(
      `INSERT INTO blog_categories (slug, name, display_order)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         display_order = EXCLUDED.display_order`,
      [cat.slug, cat.name, cat.display_order]
    );
  }

  // Seed initial 30 editorial articles across all 10 categories when table is empty
  const blogCountRes = await pool.query<{ cnt: string }>('SELECT COUNT(*) AS cnt FROM blog_posts');
  if (Number(blogCountRes.rows[0]?.cnt ?? 0) === 0) {
    for (const post of SEED_30_BLOG_POSTS) {
      const catRes = await pool.query<{ id: number }>(
        'SELECT id FROM blog_categories WHERE slug = $1',
        [post.categorySlug]
      );
      if (catRes.rowCount && catRes.rows[0]) {
        await pool.query(
          `INSERT INTO blog_posts (
             title, slug, excerpt, content, featured_image, category_id,
             author_display_name, reading_time_minutes, is_featured, is_sample,
             status, seo_title, seo_description, published_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'published', $11, $12, $13)`,
          [
            post.title,
            post.slug,
            post.excerpt,
            post.content,
            post.featuredImage,
            catRes.rows[0].id,
            post.authorName,
            post.readingTimeMinutes,
            post.isFeatured,
            post.isSample,
            `${post.title} | K.S.K Orthocare Clinic`,
            post.excerpt,
            post.publishedAt,
          ]
        );
      }
    }
  }

  // Seed uploaded clinic gallery photographs only if table is empty
  const galleryCountRes = await pool.query<{ cnt: string }>(
    'SELECT COUNT(*) AS cnt FROM gallery_images'
  );
  if (Number(galleryCountRes.rows[0]?.cnt ?? 0) === 0) {
    for (const img of SEED_GALLERY_IMAGES) {
      await pool.query(
        `INSERT INTO gallery_images (
           image_url, title, caption, alt_text, category, display_order, is_published
         )
         VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
        [
          img.image_url,
          img.title,
          img.caption,
          img.alt_text,
          img.category,
          img.display_order,
        ]
      );
    }
  }

  // Seed official clinic doctors (Dr. Fathima Afshan H.S & Dr. KSK Meeran Hussain)
  for (const doc of OFFICIAL_DOCTORS_SEED) {
    const deptRes = await pool.query<{ id: number }>(
      'SELECT id FROM departments WHERE slug = $1',
      [doc.departmentSlug]
    );
    if (deptRes.rowCount && deptRes.rows[0]) {
      await pool.query(
        `INSERT INTO doctors (
           department_id, slug, full_name, designation, qualifications, speciality,
           fellowship, tnmc_reg_no, profile_image_url, is_active
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
         ON CONFLICT (slug) DO UPDATE SET
           full_name = EXCLUDED.full_name,
           designation = EXCLUDED.designation,
           qualifications = EXCLUDED.qualifications,
           speciality = EXCLUDED.speciality,
           fellowship = EXCLUDED.fellowship,
           tnmc_reg_no = EXCLUDED.tnmc_reg_no,
           profile_image_url = COALESCE(doctors.profile_image_url, EXCLUDED.profile_image_url)`,
        [
          deptRes.rows[0].id,
          doc.slug,
          doc.fullName,
          doc.designation,
          doc.qualifications,
          doc.speciality,
          doc.fellowship,
          doc.tnmcRegNo,
          doc.profileImageUrl,
        ]
      );
    }
  }

  // Migrate legacy service slug safely without touching appointment foreign keys
  await pool.query(
    `UPDATE medical_services
     SET slug = 'rheumatoid-arthritis'
     WHERE slug = 'rheumatoid-arthritis-management'
       AND NOT EXISTS (SELECT 1 FROM medical_services WHERE slug = 'rheumatoid-arthritis')`
  );

  // Seed / sync 13 Official Medical Services while preserving existing records
  for (const svc of OFFICIAL_SERVICES_SEED) {
    const deptRes = await pool.query<{ id: number }>(
      'SELECT id FROM departments WHERE slug = $1',
      [svc.linkedDepartmentSlug]
    );
    await pool.query(
      `INSERT INTO medical_services (
         slug, title, subtitle, short_description, overview,
         what_it_involves, when_to_seek_care, facilities_note,
         image_url, image_alt, linked_department_id,
         display_order, is_featured, is_published
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, TRUE)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title`,
      [
        svc.slug,
        svc.title,
        svc.subtitle,
        svc.shortDescription,
        svc.overview,
        svc.whatItInvolves,
        svc.whenToSeekCare,
        svc.facilitiesNote,
        svc.imageUrl,
        svc.imageAlt,
        deptRes.rows[0]?.id ?? null,
        svc.displayOrder,
        svc.isFeatured,
      ]
    );
  }

  // Seed verified public YouTube videos when table is empty
  const ytCountRes = await pool.query<{ cnt: string }>(
    'SELECT COUNT(*) AS cnt FROM youtube_videos'
  );
  if (Number(ytCountRes.rows[0]?.cnt ?? 0) === 0) {
    for (const video of OFFICIAL_YOUTUBE_VIDEOS_SEED) {
      await pool.query(
        `INSERT INTO youtube_videos (
           video_id, title, thumbnail_url, video_url, display_order, is_published
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (video_id) DO NOTHING`,
        [
          video.videoId,
          video.title,
          video.thumbnailUrl,
          video.videoUrl,
          video.displayOrder,
          video.isPublished,
        ]
      );
    }
  }

  console.log('Database schema, doctors, medical services, blog categories, gallery, and admin initialized.');
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  initializeDatabase()
    .then(() => pool.end())
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}
