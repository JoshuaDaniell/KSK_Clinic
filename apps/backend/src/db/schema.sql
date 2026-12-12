-- K.S.K Orthocare Clinic - PostgreSQL Database Schema

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  full_name VARCHAR(140) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'admin'
    CHECK (role IN ('super_admin', 'admin', 'desk_staff')),
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departments (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL UNIQUE,
  short_title VARCHAR(100) NOT NULL,
  category VARCHAR(80) NOT NULL,
  tagline TEXT NOT NULL,
  display_order SMALLINT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctors (
  id SERIAL PRIMARY KEY,
  department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  full_name VARCHAR(140) NOT NULL,
  qualifications VARCHAR(220) NOT NULL,
  speciality VARCHAR(160) NOT NULL,
  bio TEXT,
  profile_image_url TEXT,
  consultation_fee NUMERIC(10, 2) CHECK (consultation_fee IS NULL OR consultation_fee >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doctors_department_active
  ON doctors (department_id, is_active);

-- Supports both doctor-specific schedules (doctor_id NOT NULL) and
-- department-level clinic schedules when "Clinic assigns doctor later" is used (doctor_id IS NULL).
CREATE TABLE IF NOT EXISTS doctor_availability (
  id SERIAL PRIMARY KEY,
  department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('Morning', 'Evening')),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes SMALLINT NOT NULL DEFAULT 15
    CHECK (slot_duration_minutes IN (10, 15, 20, 30, 45, 60)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_doctor_availability_slot
  ON doctor_availability (department_id, COALESCE(doctor_id, 0), day_of_week, session_type, start_time);

CREATE TABLE IF NOT EXISTS doctor_blocked_dates (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  blocked_date DATE NOT NULL,
  reason VARCHAR(200),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (doctor_id, blocked_date)
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  age SMALLINT NOT NULL CHECK (age >= 0 AND age <= 120),
  gender VARCHAR(32) NOT NULL
    CHECK (gender IN ('Male', 'Female', 'Other', 'Prefer not to say')),
  mobile_number VARCHAR(20) NOT NULL,
  email VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patients_mobile
  ON patients (mobile_number);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  reference_id VARCHAR(24) NOT NULL UNIQUE,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
  department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  doctor_id INTEGER REFERENCES doctors(id) ON DELETE SET NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('Morning', 'Evening')),
  reason_for_visit VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected', 'No Show')),
  consent_accepted BOOLEAN NOT NULL DEFAULT FALSE CHECK (consent_accepted = TRUE),
  admin_notes VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Critical concurrency guard:
-- Prevent two patients from booking the same doctor and time slot simultaneously.
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_doctor_slot
  ON appointments (doctor_id, appointment_date, appointment_time)
  WHERE doctor_id IS NOT NULL
    AND status NOT IN ('Cancelled', 'Rejected');

CREATE INDEX IF NOT EXISTS idx_appointments_date_status
  ON appointments (appointment_date, status);

CREATE INDEX IF NOT EXISTS idx_appointments_department
  ON appointments (department_id);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor
  ON appointments (doctor_id);

CREATE TABLE IF NOT EXISTS appointment_status_history (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  previous_status VARCHAR(20),
  new_status VARCHAR(20) NOT NULL
    CHECK (new_status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected', 'No Show')),
  changed_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  remarks VARCHAR(400),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_status_history_appointment
  ON appointment_status_history (appointment_id, changed_at DESC);


-- ==========================================================================
-- Health Insights (Blog) & Clinic Photo Gallery Tables
-- ==========================================================================

CREATE TABLE IF NOT EXISTS blog_categories (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL UNIQUE,
  display_order SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  featured_image TEXT,
  category_id INTEGER NOT NULL REFERENCES blog_categories(id) ON DELETE RESTRICT,
  author_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  author_display_name VARCHAR(140),
  reading_time_minutes SMALLINT NOT NULL DEFAULT 4 CHECK (reading_time_minutes >= 1),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  seo_title VARCHAR(200),
  seo_description VARCHAR(320),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status_published
  ON blog_posts (status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_blog_posts_category
  ON blog_posts (category_id);

CREATE TABLE IF NOT EXISTS gallery_images (
  id SERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title VARCHAR(160) NOT NULL,
  caption TEXT,
  alt_text VARCHAR(240) NOT NULL,
  category VARCHAR(80) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_published_order
  ON gallery_images (is_published, display_order ASC, id ASC);


-- ==========================================================================
-- Official Doctor Credentials & Medical Services Schema Upgrade
-- ==========================================================================

ALTER TABLE doctors ADD COLUMN IF NOT EXISTS slug VARCHAR(160) UNIQUE;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS designation VARCHAR(160);
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS fellowship TEXT;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS tnmc_reg_no VARCHAR(40);

CREATE TABLE IF NOT EXISTS medical_services (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL UNIQUE,
  subtitle VARCHAR(200),
  short_description TEXT NOT NULL,
  overview TEXT NOT NULL,
  what_it_involves TEXT NOT NULL,
  when_to_seek_care TEXT NOT NULL,
  facilities_note TEXT,
  image_url TEXT,
  image_alt VARCHAR(240),
  linked_department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  display_order SMALLINT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medical_services_published_order
  ON medical_services (is_published, display_order ASC, id ASC);

ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS service_id INTEGER REFERENCES medical_services(id) ON DELETE SET NULL;

ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS visit_type VARCHAR(24) NOT NULL DEFAULT 'New Patient';

CREATE TABLE IF NOT EXISTS youtube_videos (
  id SERIAL PRIMARY KEY,
  video_id VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(220) NOT NULL,
  thumbnail_url TEXT NOT NULL,
  video_url TEXT NOT NULL,
  display_order SMALLINT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_youtube_videos_published_order
  ON youtube_videos (is_published, display_order ASC, id ASC);
