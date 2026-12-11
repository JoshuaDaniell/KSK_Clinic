import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  type AvailabilityRule,
  expandRulesToSlots,
  getClinicTodayDateIST,
  getDayOfWeekFromISODate,
} from '../utils/slots.js';

export const publicRouter = Router();

publicRouter.get('/health', async (_req, res, next) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', service: 'ksk-orthocare-backend', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/departments', async (_req, res, next) => {
  try {
    const result = await query<{
      id: number;
      slug: string;
      name: string;
      short_title: string;
      category: string;
      tagline: string;
      display_order: number;
    }>(
      `SELECT id, slug, name, short_title, category, tagline, display_order
       FROM departments
       WHERE is_active = TRUE
       ORDER BY display_order ASC`
    );

    res.json({
      departments: result.rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        shortTitle: row.short_title,
        category: row.category,
        tagline: row.tagline,
        displayOrder: row.display_order,
      })),
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/doctors', async (req, res, next) => {
  try {
    const querySchema = z.object({
      departmentId: z.coerce.number().int().positive().optional(),
      departmentSlug: z.string().trim().min(1).max(64).optional(),
    });
    const parsed = querySchema.parse(req.query);

    const conditions: string[] = ['doc.is_active = TRUE', 'dept.is_active = TRUE'];
    const params: unknown[] = [];

    if (parsed.departmentId !== undefined) {
      params.push(parsed.departmentId);
      conditions.push(`doc.department_id = $${params.length}`);
    }
    if (parsed.departmentSlug !== undefined) {
      params.push(parsed.departmentSlug);
      conditions.push(`dept.slug = $${params.length}`);
    }

    const result = await query<{
      id: number;
      slug: string | null;
      department_id: number;
      department_name: string;
      department_slug: string;
      full_name: string;
      designation: string | null;
      qualifications: string;
      speciality: string;
      fellowship: string | null;
      tnmc_reg_no: string | null;
      bio: string | null;
      profile_image_url: string | null;
      consultation_fee: string | null;
      schedule_count: string;
    }>(
      `SELECT
         doc.id,
         doc.slug,
         doc.department_id,
         dept.name AS department_name,
         dept.slug AS department_slug,
         doc.full_name,
         doc.designation,
         doc.qualifications,
         doc.speciality,
         doc.fellowship,
         doc.tnmc_reg_no,
         doc.bio,
         doc.profile_image_url,
         doc.consultation_fee,
         (
           SELECT COUNT(*)
           FROM doctor_availability da
           WHERE da.doctor_id = doc.id AND da.is_active = TRUE
         ) AS schedule_count
       FROM doctors doc
       INNER JOIN departments dept ON dept.id = doc.department_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY CASE
         WHEN doc.slug = 'dr-ksk-meeran-hussain' THEN 0
         WHEN doc.slug = 'dr-fathima-afshan-hs' THEN 1
         ELSE 2
       END, doc.id ASC`,
      params
    );

    res.json({
      doctors: result.rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        departmentId: row.department_id,
        departmentName: row.department_name,
        departmentSlug: row.department_slug,
        fullName: row.full_name,
        designation: row.designation,
        qualifications: row.qualifications,
        speciality: row.speciality,
        fellowship: row.fellowship,
        tnmcRegNo: row.tnmc_reg_no,
        bio: row.bio,
        profileImageUrl: row.profile_image_url,
        consultationFee: row.consultation_fee !== null ? Number(row.consultation_fee) : null,
        hasConfiguredSchedule: Number(row.schedule_count) > 0,
      })),
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/doctors/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const docRes = await query<{
      id: number;
      slug: string | null;
      department_id: number;
      department_name: string;
      department_slug: string;
      full_name: string;
      designation: string | null;
      qualifications: string;
      speciality: string;
      fellowship: string | null;
      tnmc_reg_no: string | null;
      bio: string | null;
      profile_image_url: string | null;
      consultation_fee: string | null;
    }>(
      `SELECT
         doc.id, doc.slug, doc.department_id,
         dept.name AS department_name, dept.slug AS department_slug,
         doc.full_name, doc.designation, doc.qualifications, doc.speciality,
         doc.fellowship, doc.tnmc_reg_no, doc.bio, doc.profile_image_url, doc.consultation_fee
       FROM doctors doc
       INNER JOIN departments dept ON dept.id = doc.department_id
       WHERE doc.slug = $1 AND doc.is_active = TRUE`,
      [slug]
    );

    if (docRes.rowCount === 0) {
      throw new HttpError(404, 'Doctor profile not found.');
    }

    const row = docRes.rows[0];
    const schedRes = await query<{
      day_of_week: number;
      session_type: 'Morning' | 'Evening';
      start_time: string;
      end_time: string;
    }>(
      `SELECT day_of_week, session_type,
              to_char(start_time, 'HH24:MI') AS start_time,
              to_char(end_time, 'HH24:MI') AS end_time
       FROM doctor_availability
       WHERE doctor_id = $1 AND is_active = TRUE
       ORDER BY day_of_week ASC, start_time ASC`,
      [row.id]
    );

    res.json({
      doctor: {
        id: row.id,
        slug: row.slug,
        departmentId: row.department_id,
        departmentName: row.department_name,
        departmentSlug: row.department_slug,
        fullName: row.full_name,
        designation: row.designation,
        qualifications: row.qualifications,
        speciality: row.speciality,
        fellowship: row.fellowship,
        tnmcRegNo: row.tnmc_reg_no,
        bio: row.bio,
        profileImageUrl: row.profile_image_url,
        consultationFee: row.consultation_fee !== null ? Number(row.consultation_fee) : null,
        confirmedSchedule: schedRes.rows.map((s) => ({
          dayOfWeek: s.day_of_week,
          sessionType: s.session_type,
          startTime: s.start_time,
          endTime: s.end_time,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/availability', async (req, res, next) => {
  try {
    const availabilityQuerySchema = z.object({
      departmentId: z.coerce.number().int().positive(),
      doctorId: z.coerce.number().int().positive().optional(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    });

    const parsed = availabilityQuerySchema.parse(req.query);
    const todayIST = getClinicTodayDateIST();

    if (parsed.date < todayIST) {
      throw new HttpError(400, 'Cannot query availability for past dates.');
    }

    const deptResult = await query<{ id: number; name: string }>(
      'SELECT id, name FROM departments WHERE id = $1 AND is_active = TRUE',
      [parsed.departmentId]
    );
    if (deptResult.rowCount === 0) {
      throw new HttpError(404, 'Selected department was not found.');
    }

    if (parsed.doctorId !== undefined) {
      const docResult = await query<{ id: number; department_id: number }>(
        'SELECT id, department_id FROM doctors WHERE id = $1 AND is_active = TRUE',
        [parsed.doctorId]
      );
      if (docResult.rowCount === 0 || docResult.rows[0].department_id !== parsed.departmentId) {
        throw new HttpError(404, 'Selected doctor was not found in this department.');
      }

      const blockedResult = await query<{ reason: string | null }>(
        `SELECT reason
         FROM doctor_blocked_dates
         WHERE doctor_id = $1 AND blocked_date = $2`,
        [parsed.doctorId, parsed.date]
      );
      if ((blockedResult.rowCount ?? 0) > 0) {
        res.json({
          date: parsed.date,
          departmentId: parsed.departmentId,
          doctorId: parsed.doctorId,
          scheduleConfigured: true,
          isBlockedDate: true,
          blockedReason: blockedResult.rows[0].reason ?? 'Doctor unavailable on selected date.',
          morningSlots: [],
          eveningSlots: [],
        });
        return;
      }
    }

    const dayOfWeek = getDayOfWeekFromISODate(parsed.date);

    let rulesResult;
    if (parsed.doctorId !== undefined) {
      rulesResult = await query<AvailabilityRule>(
        `SELECT id, department_id, doctor_id, day_of_week, session_type,
                to_char(start_time, 'HH24:MI') AS start_time,
                to_char(end_time, 'HH24:MI') AS end_time,
                slot_duration_minutes
         FROM doctor_availability
         WHERE doctor_id = $1 AND day_of_week = $2 AND is_active = TRUE
         ORDER BY start_time ASC`,
        [parsed.doctorId, dayOfWeek]
      );
    } else {
      // For "Clinic assigns doctor later", use administrator-configured department-level schedules
      // (doctor_id IS NULL) or, if none, active doctors' schedules for that department on that day.
      rulesResult = await query<AvailabilityRule>(
        `SELECT id, department_id, doctor_id, day_of_week, session_type,
                to_char(start_time, 'HH24:MI') AS start_time,
                to_char(end_time, 'HH24:MI') AS end_time,
                slot_duration_minutes
         FROM doctor_availability
         WHERE department_id = $1 AND doctor_id IS NULL AND day_of_week = $2 AND is_active = TRUE
         ORDER BY start_time ASC`,
        [parsed.departmentId, dayOfWeek]
      );
    }

    if ((rulesResult.rowCount ?? 0) === 0) {
      // Check if ANY schedule exists on any weekday for this doctor/department
      const anyScheduleCheck =
        parsed.doctorId !== undefined
          ? await query<{ cnt: string }>(
              'SELECT COUNT(*) AS cnt FROM doctor_availability WHERE doctor_id = $1 AND is_active = TRUE',
              [parsed.doctorId]
            )
          : await query<{ cnt: string }>(
              'SELECT COUNT(*) AS cnt FROM doctor_availability WHERE department_id = $1 AND doctor_id IS NULL AND is_active = TRUE',
              [parsed.departmentId]
            );

      res.json({
        date: parsed.date,
        departmentId: parsed.departmentId,
        doctorId: parsed.doctorId ?? null,
        scheduleConfigured: Number(anyScheduleCheck.rows[0]?.cnt ?? 0) > 0,
        isBlockedDate: false,
        blockedReason: null,
        morningSlots: [],
        eveningSlots: [],
      });
      return;
    }

    // Fetch already booked times (never returning patient details!)
    const bookedResult =
      parsed.doctorId !== undefined
        ? await query<{ slot_time: string }>(
            `SELECT to_char(appointment_time, 'HH24:MI') AS slot_time
             FROM appointments
             WHERE doctor_id = $1
               AND appointment_date = $2
               AND status NOT IN ('Cancelled', 'Rejected')`,
            [parsed.doctorId, parsed.date]
          )
        : await query<{ slot_time: string }>(
            `SELECT to_char(appointment_time, 'HH24:MI') AS slot_time
             FROM appointments
             WHERE department_id = $1
               AND doctor_id IS NULL
               AND appointment_date = $2
               AND status NOT IN ('Cancelled', 'Rejected')`,
            [parsed.departmentId, parsed.date]
          );

    const bookedSet = new Set(bookedResult.rows.map((r) => r.slot_time));
    const { morningSlots, eveningSlots } = expandRulesToSlots(
      rulesResult.rows,
      bookedSet,
      parsed.date
    );

    res.json({
      date: parsed.date,
      departmentId: parsed.departmentId,
      doctorId: parsed.doctorId ?? null,
      scheduleConfigured: true,
      isBlockedDate: false,
      blockedReason: null,
      morningSlots,
      eveningSlots,
    });
  } catch (err) {
    next(err);
  }
});
