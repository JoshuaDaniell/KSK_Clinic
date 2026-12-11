import bcrypt from 'bcryptjs';
import ExcelJS from 'exceljs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { query, withTransaction } from '../db/pool.js';
import {
  type AuthenticatedRequest,
  requireAdminAuth,
  requireRole,
  signAdminToken,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { formatTimeLabel, getClinicTodayDateIST } from '../utils/slots.js';
import { imageUploadMiddleware, saveValidatedImage } from '../utils/upload.js';

export const adminRouter = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

adminRouter.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const loginSchema = z.object({
      email: z.string().trim().email(),
      password: z.string().min(1),
    });
    const { email, password } = loginSchema.parse(req.body);

    const userRes = await query<{
      id: number;
      email: string;
      full_name: string;
      role: 'super_admin' | 'admin' | 'desk_staff';
      password_hash: string;
      is_active: boolean;
    }>(
      `SELECT id, email, full_name, role, password_hash, is_active
       FROM admin_users
       WHERE email = $1`,
      [email.toLowerCase()]
    );

    if (userRes.rowCount === 0 || !userRes.rows[0].is_active) {
      throw new HttpError(401, 'Invalid administrator credentials.');
    }

    const user = userRes.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      throw new HttpError(401, 'Invalid administrator credentials.');
    }

    const adminPayload = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    };

    const token = signAdminToken(adminPayload);
    res.json({ token, admin: adminPayload });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  res.json({ admin: req.admin });
});

adminRouter.get(
  '/dashboard',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const todayIST = getClinicTodayDateIST();
      const statsRes = await query<{
        total: string;
        today: string;
        pending: string;
        confirmed: string;
        cancelled: string;
        completed: string;
      }>(
        `SELECT
           COUNT(*) AS total,
           COUNT(*) FILTER (WHERE appointment_date = $1::date) AS today,
           COUNT(*) FILTER (WHERE status = 'Pending') AS pending,
           COUNT(*) FILTER (WHERE status = 'Confirmed') AS confirmed,
           COUNT(*) FILTER (WHERE status = 'Cancelled') AS cancelled,
           COUNT(*) FILTER (WHERE status = 'Completed') AS completed
         FROM appointments`,
        [todayIST]
      );

      const row = statsRes.rows[0];
      res.json({
        summary: {
          totalAppointments: Number(row.total),
          todaysAppointments: Number(row.today),
          pendingAppointments: Number(row.pending),
          confirmedAppointments: Number(row.confirmed),
          cancelledAppointments: Number(row.cancelled),
          completedAppointments: Number(row.completed),
        },
        todayDate: todayIST,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Export filtered appointments to Excel (.xlsx)
adminRouter.get(
  '/appointments/export',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (req, res, next) => {
    try {
      const filterSchema = z.object({
        search: z.string().trim().max(120).optional(),
        departmentId: z.coerce.number().int().positive().optional(),
        doctorId: z.coerce.number().int().positive().optional(),
        status: z.string().trim().optional(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      });
      const filters = filterSchema.parse(req.query);

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (filters.search) {
        params.push(`%${filters.search}%`);
        conditions.push(
          `(p.full_name ILIKE $${params.length} OR p.mobile_number ILIKE $${params.length} OR a.reference_id ILIKE $${params.length})`
        );
      }
      if (filters.departmentId !== undefined) {
        params.push(filters.departmentId);
        conditions.push(`a.department_id = $${params.length}`);
      }
      if (filters.doctorId !== undefined) {
        params.push(filters.doctorId);
        conditions.push(`a.doctor_id = $${params.length}`);
      }
      if (filters.status) {
        params.push(filters.status);
        conditions.push(`a.status = $${params.length}`);
      }
      if (filters.date) {
        params.push(filters.date);
        conditions.push(`a.appointment_date = $${params.length}::date`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rowsRes = await query<{
        reference_id: string;
        status: string;
        appointment_date: string;
        appointment_time: string;
        session_type: string;
        patient_name: string;
        age: number;
        gender: string;
        mobile_number: string;
        email: string | null;
        department_name: string;
        doctor_name: string | null;
        reason_for_visit: string | null;
        created_at: string;
      }>(
        `SELECT
           a.reference_id,
           a.status,
           to_char(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
           to_char(a.appointment_time, 'HH24:MI') AS appointment_time,
           a.session_type,
           p.full_name AS patient_name,
           p.age,
           p.gender,
           p.mobile_number,
           p.email,
           dept.name AS department_name,
           doc.full_name AS doctor_name,
           a.reason_for_visit,
           to_char(a.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') AS created_at
         FROM appointments a
         INNER JOIN patients p ON p.id = a.patient_id
         INNER JOIN departments dept ON dept.id = a.department_id
         LEFT JOIN doctors doc ON doc.id = a.doctor_id
         ${whereClause}
         ORDER BY a.appointment_date DESC, a.appointment_time ASC`,
        params
      );

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'K.S.K Orthocare Clinic';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Appointments');
      sheet.columns = [
        { header: 'Reference ID', key: 'referenceId', width: 20 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Date', key: 'date', width: 14 },
        { header: 'Time', key: 'time', width: 14 },
        { header: 'Session', key: 'session', width: 12 },
        { header: 'Department', key: 'department', width: 22 },
        { header: 'Doctor', key: 'doctor', width: 26 },
        { header: 'Patient Name', key: 'patientName', width: 24 },
        { header: 'Age', key: 'age', width: 8 },
        { header: 'Gender', key: 'gender', width: 16 },
        { header: 'Mobile', key: 'mobile', width: 16 },
        { header: 'Email', key: 'email', width: 24 },
        { header: 'Reason for Visit', key: 'reason', width: 32 },
        { header: 'Booked At (IST)', key: 'createdAt', width: 20 },
      ];

      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0A2540' },
      };

      for (const r of rowsRes.rows) {
        sheet.addRow({
          referenceId: r.reference_id,
          status: r.status,
          date: r.appointment_date,
          time: formatTimeLabel(r.appointment_time),
          session: r.session_type,
          department: r.department_name,
          doctor: r.doctor_name ?? 'To be assigned by clinic',
          patientName: r.patient_name,
          age: r.age,
          gender: r.gender,
          mobile: r.mobile_number,
          email: r.email ?? '',
          reason: r.reason_for_visit ?? '',
          createdAt: r.created_at,
        });
      }

      const filename = `ksk-orthocare-appointments-${getClinicTodayDateIST()}.xlsx`;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      await workbook.xlsx.write(res);
      res.end();
    } catch (err) {
      next(err);
    }
  }
);

// Admin Doctor Management
adminRouter.post(
  '/doctors/upload-image',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  imageUploadMiddleware.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new HttpError(400, 'Please choose a doctor portrait image.');
      }
      const saved = await saveValidatedImage(req.file, 'doctors');
      res.status(201).json({ imageUrl: saved.apiUrl });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.get(
  '/doctors',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const result = await query<{
        id: number;
        slug: string | null;
        department_id: number;
        department_name: string;
        full_name: string;
        designation: string | null;
        qualifications: string;
        speciality: string;
        fellowship: string | null;
        tnmc_reg_no: string | null;
        bio: string | null;
        profile_image_url: string | null;
        consultation_fee: string | null;
        is_active: boolean;
      }>(
        `SELECT doc.id, doc.slug, doc.department_id, dept.name AS department_name,
                doc.full_name, doc.designation, doc.qualifications, doc.speciality,
                doc.fellowship, doc.tnmc_reg_no, doc.bio,
                doc.profile_image_url, doc.consultation_fee, doc.is_active
         FROM doctors doc
         INNER JOIN departments dept ON dept.id = doc.department_id
         ORDER BY doc.id ASC`
      );

      res.json({
        doctors: result.rows.map((row) => ({
          id: row.id,
          slug: row.slug,
          departmentId: row.department_id,
          departmentName: row.department_name,
          fullName: row.full_name,
          designation: row.designation,
          qualifications: row.qualifications,
          speciality: row.speciality,
          fellowship: row.fellowship,
          tnmcRegNo: row.tnmc_reg_no,
          bio: row.bio,
          profileImageUrl: row.profile_image_url,
          consultationFee: row.consultation_fee !== null ? Number(row.consultation_fee) : null,
          isActive: row.is_active,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

const createDoctorSchema = z.object({
  departmentId: z.coerce.number().int().positive(),
  slug: z.string().trim().max(160).optional(),
  fullName: z.string().trim().min(3).max(140),
  designation: z.string().trim().max(160).nullable().optional(),
  qualifications: z.string().trim().min(2).max(220),
  speciality: z.string().trim().min(2).max(160),
  fellowship: z.string().trim().max(400).nullable().optional(),
  tnmcRegNo: z.string().trim().max(40).nullable().optional(),
  bio: z.string().trim().max(1000).optional().or(z.literal('')),
  profileImageUrl: z.string().trim().max(500).nullable().optional(),
  consultationFee: z.coerce.number().min(0).max(50000).nullable().optional(),
  isActive: z.boolean().default(true),
});

function slugifyDoctorName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

adminRouter.post(
  '/doctors',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const input = createDoctorSchema.parse(req.body);
      const finalSlug = slugifyDoctorName(input.slug || input.fullName);
      const insertRes = await query<{
        id: number;
        slug: string | null;
        department_id: number;
        full_name: string;
        designation: string | null;
        qualifications: string;
        speciality: string;
        fellowship: string | null;
        tnmc_reg_no: string | null;
        consultation_fee: string | null;
        is_active: boolean;
      }>(
        `INSERT INTO doctors (
           department_id, slug, full_name, designation, qualifications, speciality,
           fellowship, tnmc_reg_no, bio, profile_image_url, consultation_fee, is_active
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, slug, department_id, full_name, designation, qualifications,
                   speciality, fellowship, tnmc_reg_no, consultation_fee, is_active`,
        [
          input.departmentId,
          finalSlug,
          input.fullName,
          input.designation || null,
          input.qualifications,
          input.speciality,
          input.fellowship || null,
          input.tnmcRegNo || null,
          input.bio || null,
          input.profileImageUrl || null,
          input.consultationFee ?? null,
          input.isActive,
        ]
      );

      const row = insertRes.rows[0];
      res.status(201).json({
        doctor: {
          id: row.id,
          slug: row.slug,
          departmentId: row.department_id,
          fullName: row.full_name,
          designation: row.designation,
          qualifications: row.qualifications,
          speciality: row.speciality,
          fellowship: row.fellowship,
          tnmcRegNo: row.tnmc_reg_no,
          consultationFee: row.consultation_fee !== null ? Number(row.consultation_fee) : null,
          isActive: row.is_active,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.patch(
  '/doctors/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const input = createDoctorSchema.partial().parse(req.body);

      const existing = await query<{ id: number }>(
        'SELECT id FROM doctors WHERE id = $1',
        [id]
      );
      if (existing.rowCount === 0) {
        throw new HttpError(404, 'Doctor not found.');
      }

      const updateRes = await query<{
        id: number;
        slug: string | null;
        department_id: number;
        full_name: string;
        designation: string | null;
        qualifications: string;
        speciality: string;
        fellowship: string | null;
        tnmc_reg_no: string | null;
        consultation_fee: string | null;
        is_active: boolean;
      }>(
        `UPDATE doctors
         SET department_id = COALESCE($1, department_id),
             slug = COALESCE($2, slug),
             full_name = COALESCE($3, full_name),
             designation = COALESCE($4, designation),
             qualifications = COALESCE($5, qualifications),
             speciality = COALESCE($6, speciality),
             fellowship = COALESCE($7, fellowship),
             tnmc_reg_no = COALESCE($8, tnmc_reg_no),
             bio = COALESCE($9, bio),
             profile_image_url = COALESCE($10, profile_image_url),
             consultation_fee = COALESCE($11, consultation_fee),
             is_active = COALESCE($12, is_active),
             updated_at = NOW()
         WHERE id = $13
         RETURNING id, slug, department_id, full_name, designation, qualifications,
                   speciality, fellowship, tnmc_reg_no, consultation_fee, is_active`,
        [
          input.departmentId ?? null,
          input.slug ? slugifyDoctorName(input.slug) : null,
          input.fullName ?? null,
          input.designation === undefined ? null : input.designation,
          input.qualifications ?? null,
          input.speciality ?? null,
          input.fellowship === undefined ? null : input.fellowship,
          input.tnmcRegNo === undefined ? null : input.tnmcRegNo,
          input.bio === undefined ? null : input.bio || null,
          input.profileImageUrl === undefined ? null : input.profileImageUrl || null,
          input.consultationFee === undefined ? null : input.consultationFee,
          input.isActive ?? null,
          id,
        ]
      );

      const row = updateRes.rows[0];
      res.json({
        doctor: {
          id: row.id,
          slug: row.slug,
          departmentId: row.department_id,
          fullName: row.full_name,
          designation: row.designation,
          qualifications: row.qualifications,
          speciality: row.speciality,
          fellowship: row.fellowship,
          tnmcRegNo: row.tnmc_reg_no,
          consultationFee: row.consultation_fee !== null ? Number(row.consultation_fee) : null,
          isActive: row.is_active,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// Admin Schedule / Availability Configuration
adminRouter.get(
  '/availability',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const rulesRes = await query<{
        id: number;
        department_id: number;
        department_name: string;
        doctor_id: number | null;
        doctor_name: string | null;
        day_of_week: number;
        session_type: 'Morning' | 'Evening';
        start_time: string;
        end_time: string;
        slot_duration_minutes: number;
        is_active: boolean;
      }>(
        `SELECT
           da.id,
           da.department_id,
           dept.name AS department_name,
           da.doctor_id,
           doc.full_name AS doctor_name,
           da.day_of_week,
           da.session_type,
           to_char(da.start_time, 'HH24:MI') AS start_time,
           to_char(da.end_time, 'HH24:MI') AS end_time,
           da.slot_duration_minutes,
           da.is_active
         FROM doctor_availability da
         INNER JOIN departments dept ON dept.id = da.department_id
         LEFT JOIN doctors doc ON doc.id = da.doctor_id
         ORDER BY dept.display_order ASC, da.doctor_id NULLS FIRST, da.day_of_week ASC, da.start_time ASC`
      );

      res.json({
        schedules: rulesRes.rows.map((r) => ({
          id: r.id,
          departmentId: r.department_id,
          departmentName: r.department_name,
          doctorId: r.doctor_id,
          doctorName: r.doctor_name ?? 'Department General OPD (Clinic Assigned)',
          dayOfWeek: r.day_of_week,
          sessionType: r.session_type,
          startTime: r.start_time,
          endTime: r.end_time,
          slotDurationMinutes: r.slot_duration_minutes,
          isActive: r.is_active,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/availability',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const scheduleSchema = z.object({
        departmentId: z.coerce.number().int().positive(),
        doctorId: z.coerce.number().int().positive().nullable().optional(),
        daysOfWeek: z.array(z.coerce.number().int().min(0).max(6)).min(1),
        sessionType: z.enum(['Morning', 'Evening']),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        slotDurationMinutes: z.coerce
          .number()
          .int()
          .refine((v) => [10, 15, 20, 30, 45, 60].includes(v), {
            message: 'Slot duration must be 10, 15, 20, 30, 45, or 60 minutes',
          })
          .default(15),
      });

      const input = scheduleSchema.parse(req.body);
      if (input.endTime <= input.startTime) {
        throw new HttpError(400, 'End time must be after start time.');
      }

      if (input.doctorId) {
        const docRes = await query<{ department_id: number }>(
          'SELECT department_id FROM doctors WHERE id = $1',
          [input.doctorId]
        );
        if (docRes.rowCount === 0 || docRes.rows[0].department_id !== input.departmentId) {
          throw new HttpError(400, 'Doctor does not belong to the specified department.');
        }
      }

      const createdIds = await withTransaction(async (client) => {
        const ids: number[] = [];
        for (const day of input.daysOfWeek) {
          const upsert = await client.query<{ id: number }>(
            `INSERT INTO doctor_availability (
               department_id, doctor_id, day_of_week, session_type,
               start_time, end_time, slot_duration_minutes, is_active
             )
             VALUES ($1, $2, $3, $4, $5::time, $6::time, $7, TRUE)
             ON CONFLICT (department_id, COALESCE(doctor_id, 0), day_of_week, session_type, start_time)
             DO UPDATE SET
               end_time = EXCLUDED.end_time,
               slot_duration_minutes = EXCLUDED.slot_duration_minutes,
               is_active = TRUE,
               updated_at = NOW()
             RETURNING id`,
            [
              input.departmentId,
              input.doctorId ?? null,
              day,
              input.sessionType,
              input.startTime,
              input.endTime,
              input.slotDurationMinutes,
            ]
          );
          ids.push(upsert.rows[0].id);
        }
        return ids;
      });

      res.status(201).json({
        message: 'Availability schedule saved.',
        scheduleIds: createdIds,
      });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/availability/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const delRes = await query('DELETE FROM doctor_availability WHERE id = $1 RETURNING id', [id]);
      if (delRes.rowCount === 0) {
        throw new HttpError(404, 'Schedule rule not found.');
      }
      res.json({ message: 'Availability rule removed.' });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/blocked-dates',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const schema = z.object({
        doctorId: z.coerce.number().int().positive(),
        blockedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        reason: z.string().trim().max(200).optional(),
      });
      const input = schema.parse(req.body);
      const result = await query<{ id: number }>(
        `INSERT INTO doctor_blocked_dates (doctor_id, blocked_date, reason)
         VALUES ($1, $2::date, $3)
         ON CONFLICT (doctor_id, blocked_date) DO UPDATE SET reason = EXCLUDED.reason
         RETURNING id`,
        [input.doctorId, input.blockedDate, input.reason || null]
      );
      res.status(201).json({ id: result.rows[0].id });
    } catch (err) {
      next(err);
    }
  }
);
