import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/pool.js';
import {
  type AuthenticatedRequest,
  requireAdminAuth,
  requireRole,
  signBookingReceiptToken,
  tryExtractAdmin,
  verifyBookingReceiptToken,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  type AvailabilityRule,
  expandRulesToSlots,
  formatTimeLabel,
  generateAppointmentReference,
  getClinicTodayDateIST,
  getDayOfWeekFromISODate,
} from '../utils/slots.js';

export const appointmentsRouter = Router();

const APPOINTMENT_STATUSES = [
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
  'Rejected',
  'No Show',
] as const;

const createAppointmentSchema = z.object({
  patientFullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(140, 'Full name is too long'),
  age: z.coerce
    .number()
    .int('Age must be a whole number')
    .min(0, 'Age cannot be negative')
    .max(120, 'Please enter a valid age'),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(160)
    .optional()
    .or(z.literal('')),
  departmentId: z.coerce.number().int().positive(),
  serviceId: z.coerce.number().int().positive().nullable().optional(),
  doctorId: z.coerce.number().int().positive().nullable().optional(),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Appointment date must be YYYY-MM-DD'),
  appointmentTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Appointment time must be HH:MM'),
  reasonForVisit: z.string().trim().max(500).optional().or(z.literal('')),
  visitType: z.enum(['New Patient', 'Previous Patient']).default('New Patient'),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Privacy consent must be accepted before confirming.' }),
  }),
});

appointmentsRouter.post('/', async (req, res, next) => {
  try {
    const input = createAppointmentSchema.parse(req.body);
    const todayIST = getClinicTodayDateIST();

    if (input.appointmentDate < todayIST) {
      throw new HttpError(400, 'Past dates cannot be selected for appointments.');
    }

    const result = await withTransaction(async (client) => {
      // 1. Validate Department
      const deptRes = await client.query<{ id: number; name: string; slug: string }>(
        'SELECT id, name, slug FROM departments WHERE id = $1 AND is_active = TRUE',
        [input.departmentId]
      );
      if (deptRes.rowCount === 0) {
        throw new HttpError(404, 'Selected department is unavailable.');
      }
      const department = deptRes.rows[0];

      // 2. Validate & lock Doctor if chosen
      let doctor: {
        id: number;
        full_name: string;
        qualifications: string;
        speciality: string;
        consultation_fee: string | null;
      } | null = null;

      if (input.doctorId) {
        const docRes = await client.query<{
          id: number;
          department_id: number;
          full_name: string;
          qualifications: string;
          speciality: string;
          consultation_fee: string | null;
          is_active: boolean;
        }>(
          `SELECT id, department_id, full_name, qualifications, speciality, consultation_fee, is_active
           FROM doctors
           WHERE id = $1
           FOR UPDATE`,
          [input.doctorId]
        );
        if (docRes.rowCount === 0 || !docRes.rows[0].is_active) {
          throw new HttpError(404, 'Selected doctor is not available.');
        }
        if (docRes.rows[0].department_id !== input.departmentId) {
          throw new HttpError(400, 'Selected doctor does not belong to the chosen department.');
        }

        const blockedRes = await client.query(
          `SELECT 1 FROM doctor_blocked_dates WHERE doctor_id = $1 AND blocked_date = $2`,
          [input.doctorId, input.appointmentDate]
        );
        if ((blockedRes.rowCount ?? 0) > 0) {
          throw new HttpError(409, 'Doctor is unavailable on the selected date.');
        }

        doctor = docRes.rows[0];
      }

      // 3. Verify requested slot matches administrator-configured schedule
      const dayOfWeek = getDayOfWeekFromISODate(input.appointmentDate);
      const rulesRes = doctor
        ? await client.query<AvailabilityRule>(
            `SELECT id, department_id, doctor_id, day_of_week, session_type,
                    to_char(start_time, 'HH24:MI') AS start_time,
                    to_char(end_time, 'HH24:MI') AS end_time,
                    slot_duration_minutes
             FROM doctor_availability
             WHERE doctor_id = $1 AND day_of_week = $2 AND is_active = TRUE`,
            [doctor.id, dayOfWeek]
          )
        : await client.query<AvailabilityRule>(
            `SELECT id, department_id, doctor_id, day_of_week, session_type,
                    to_char(start_time, 'HH24:MI') AS start_time,
                    to_char(end_time, 'HH24:MI') AS end_time,
                    slot_duration_minutes
             FROM doctor_availability
             WHERE department_id = $1 AND doctor_id IS NULL AND day_of_week = $2 AND is_active = TRUE`,
            [department.id, dayOfWeek]
          );

      if ((rulesRes.rowCount ?? 0) === 0) {
        throw new HttpError(
          400,
          'No administrator-configured schedule exists for the chosen date.'
        );
      }

      const { morningSlots, eveningSlots } = expandRulesToSlots(
        rulesRes.rows,
        new Set<string>(),
        input.appointmentDate
      );
      const matchingSlot = [...morningSlots, ...eveningSlots].find(
        (s) => s.time === input.appointmentTime
      );
      if (!matchingSlot) {
        throw new HttpError(400, 'Selected time does not match a configured clinic slot.');
      }
      if (!matchingSlot.available) {
        throw new HttpError(400, 'Selected time slot is in the past and no longer open.');
      }

      // 4. Prevent duplicate booking by the same patient on same date/time
      const duplicatePatientRes = await client.query(
        `SELECT a.id
         FROM appointments a
         INNER JOIN patients p ON p.id = a.patient_id
         WHERE p.mobile_number = $1
           AND a.appointment_date = $2
           AND a.appointment_time = $3::time
           AND a.status NOT IN ('Cancelled', 'Rejected')`,
        [input.mobileNumber, input.appointmentDate, input.appointmentTime]
      );
      if ((duplicatePatientRes.rowCount ?? 0) > 0) {
        throw new HttpError(
          409,
          'An active appointment already exists for this mobile number at the same date and time.'
        );
      }

      // If doctor_id is NULL (Assign later), serialize on department slot to check duplicates safely
      if (!doctor) {
        const existingUnassigned = await client.query(
          `SELECT id FROM appointments
           WHERE department_id = $1
             AND doctor_id IS NULL
             AND appointment_date = $2
             AND appointment_time = $3::time
             AND status NOT IN ('Cancelled', 'Rejected')
           FOR UPDATE`,
          [department.id, input.appointmentDate, input.appointmentTime]
        );
        if ((existingUnassigned.rowCount ?? 0) > 0) {
          throw new HttpError(
            409,
            'This department time slot has already been reserved. Please choose another slot.'
          );
        }
      }

      // 5. Insert Patient
      const patientRes = await client.query<{ id: number }>(
        `INSERT INTO patients (full_name, age, gender, mobile_number, email)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          input.patientFullName,
          input.age,
          input.gender,
          input.mobileNumber,
          input.email || null,
        ]
      );
      const patientId = patientRes.rows[0].id;

      // 6. Insert Appointment (DB partial unique index uq_active_doctor_slot enforces concurrent doctor double-booking safety)
      const referenceId = generateAppointmentReference(input.appointmentDate);
      const appointmentRes = await client.query<{
        id: number;
        reference_id: string;
        status: string;
        created_at: string;
      }>(
        `INSERT INTO appointments (
           reference_id, patient_id, department_id, service_id, doctor_id,
           appointment_date, appointment_time, session_type,
           reason_for_visit, visit_type, status, consent_accepted
         )
         VALUES ($1, $2, $3, $4, $5, $6::date, $7::time, $8, $9, $10, 'Pending', TRUE)
         RETURNING id, reference_id, status, created_at`,
        [
          referenceId,
          patientId,
          department.id,
          input.serviceId ?? null,
          doctor ? doctor.id : null,
          input.appointmentDate,
          input.appointmentTime,
          matchingSlot.session,
          input.reasonForVisit || null,
          input.visitType,
        ]
      );

      const appt = appointmentRes.rows[0];

      // 7. Record Status History
      await client.query(
        `INSERT INTO appointment_status_history (appointment_id, previous_status, new_status, remarks)
         VALUES ($1, NULL, 'Pending', 'Appointment request submitted online by patient')`,
        [appt.id]
      );

      // Look up optional medical service title if provided
      let resolvedServiceTitle: string | null = null;
      if (input.serviceId) {
        const svcRes = await client.query<{ title: string }>(
          'SELECT title FROM medical_services WHERE id = $1',
          [input.serviceId]
        );
        resolvedServiceTitle = svcRes.rows[0]?.title ?? null;
      }

      return {
        id: appt.id,
        referenceId: appt.reference_id,
        status: appt.status,
        createdAt: appt.created_at,
        patientName: input.patientFullName,
        age: input.age,
        gender: input.gender,
        mobileNumber: input.mobileNumber,
        email: input.email || null,
        departmentId: department.id,
        departmentName: department.name,
        serviceId: input.serviceId ?? null,
        serviceTitle: resolvedServiceTitle,
        doctorId: doctor ? doctor.id : null,
        doctorName: doctor ? doctor.full_name : 'To be assigned by clinic',
        doctorQualifications: doctor ? doctor.qualifications : null,
        consultationFee:
          doctor && doctor.consultation_fee !== null
            ? Number(doctor.consultation_fee)
            : null,
        appointmentDate: input.appointmentDate,
        appointmentTime: input.appointmentTime,
        appointmentTimeLabel: formatTimeLabel(input.appointmentTime),
        sessionType: matchingSlot.session,
        reasonForVisit: input.reasonForVisit || null,
        visitType: input.visitType,
      };
    });

    const receiptToken = signBookingReceiptToken(result.referenceId, result.mobileNumber);

    res.status(201).json({
      message: 'Appointment request received.',
      appointment: result,
      receiptToken,
    });
  } catch (err) {
    next(err);
  }
});

// Admin-only listing with search, filters, and dashboard metrics
appointmentsRouter.get(
  '/',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const filterSchema = z.object({
        search: z.string().trim().max(120).optional(),
        departmentId: z.coerce.number().int().positive().optional(),
        serviceId: z.coerce.number().int().positive().optional(),
        doctorId: z.coerce.number().int().positive().optional(),
        status: z.enum(APPOINTMENT_STATUSES).optional(),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
        limit: z.coerce.number().int().min(1).max(200).default(50),
        offset: z.coerce.number().int().min(0).default(0),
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
      if (filters.serviceId !== undefined) {
        params.push(filters.serviceId);
        conditions.push(`a.service_id = $${params.length}`);
      }
      if (filters.doctorId !== undefined) {
        params.push(filters.doctorId);
        conditions.push(`a.doctor_id = $${params.length}`);
      }
      if (filters.status !== undefined) {
        params.push(filters.status);
        conditions.push(`a.status = $${params.length}`);
      }
      if (filters.date !== undefined) {
        params.push(filters.date);
        conditions.push(`a.appointment_date = $${params.length}::date`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      params.push(filters.limit, filters.offset);

      const listRes = await query<{
        id: number;
        reference_id: string;
        status: string;
        appointment_date: string;
        appointment_time: string;
        session_type: string;
        reason_for_visit: string | null;
        visit_type: string;
        admin_notes: string | null;
        created_at: string;
        patient_name: string;
        patient_age: number;
        patient_gender: string;
        patient_mobile: string;
        patient_email: string | null;
        department_id: number;
        department_name: string;
        service_id: number | null;
        service_title: string | null;
        doctor_id: number | null;
        doctor_name: string | null;
        doctor_qualifications: string | null;
      }>(
        `SELECT
           a.id,
           a.reference_id,
           a.status,
           to_char(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
           to_char(a.appointment_time, 'HH24:MI') AS appointment_time,
           a.session_type,
           a.reason_for_visit,
           a.visit_type,
           a.admin_notes,
           a.created_at,
           p.full_name AS patient_name,
           p.age AS patient_age,
           p.gender AS patient_gender,
           p.mobile_number AS patient_mobile,
           p.email AS patient_email,
           dept.id AS department_id,
           dept.name AS department_name,
           svc.id AS service_id,
           svc.title AS service_title,
           doc.id AS doctor_id,
           doc.full_name AS doctor_name,
           doc.qualifications AS doctor_qualifications
         FROM appointments a
         INNER JOIN patients p ON p.id = a.patient_id
         INNER JOIN departments dept ON dept.id = a.department_id
         LEFT JOIN medical_services svc ON svc.id = a.service_id
         LEFT JOIN doctors doc ON doc.id = a.doctor_id
         ${whereClause}
         ORDER BY a.appointment_date DESC, a.appointment_time ASC, a.created_at DESC
         LIMIT $${params.length - 1} OFFSET $${params.length}`,
        params
      );

      res.json({
        appointments: listRes.rows.map((r) => ({
          id: r.id,
          referenceId: r.reference_id,
          status: r.status,
          appointmentDate: r.appointment_date,
          appointmentTime: r.appointment_time,
          appointmentTimeLabel: formatTimeLabel(r.appointment_time),
          sessionType: r.session_type,
          reasonForVisit: r.reason_for_visit,
          visitType: r.visit_type,
          adminNotes: r.admin_notes,
          createdAt: r.created_at,
          patientName: r.patient_name,
          age: r.patient_age,
          gender: r.patient_gender,
          mobileNumber: r.patient_mobile,
          email: r.patient_email,
          departmentId: r.department_id,
          departmentName: r.department_name,
          serviceId: r.service_id,
          serviceTitle: r.service_title,
          doctorId: r.doctor_id,
          doctorName: r.doctor_name ?? 'To be assigned by clinic',
          doctorQualifications: r.doctor_qualifications,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// Protected single appointment lookup:
// Requires EITHER admin auth OR a valid signed booking receipt token matching that reference_id.
appointmentsRouter.get('/:id', async (req, res, next) => {
  try {
    const rawId = req.params.id;
    const admin = tryExtractAdmin(req);
    const tokenHeader = req.headers['x-booking-token'];
    const tokenQuery = typeof req.query.token === 'string' ? req.query.token : undefined;
    const receiptToken = typeof tokenHeader === 'string' ? tokenHeader : tokenQuery;

    const isNumericId = /^\d+$/.test(rawId);

    if (!admin) {
      if (isNumericId || !receiptToken) {
        throw new HttpError(401, 'Authentication or valid booking receipt token required.');
      }
      const decoded = verifyBookingReceiptToken(receiptToken);
      if (!decoded || decoded.referenceId !== rawId) {
        throw new HttpError(403, 'Invalid or expired booking receipt token.');
      }
    }

    const whereSql = isNumericId ? 'a.id = $1' : 'a.reference_id = $1';
    const paramVal = isNumericId ? Number(rawId) : rawId;

    const apptRes = await query<{
      id: number;
      reference_id: string;
      status: string;
      appointment_date: string;
      appointment_time: string;
      session_type: string;
      reason_for_visit: string | null;
      visit_type: string;
      admin_notes: string | null;
      created_at: string;
      patient_name: string;
      patient_age: number;
      patient_gender: string;
      patient_mobile: string;
      patient_email: string | null;
      department_id: number;
      department_name: string;
      service_id: number | null;
      service_title: string | null;
      doctor_id: number | null;
      doctor_name: string | null;
      doctor_qualifications: string | null;
      consultation_fee: string | null;
    }>(
      `SELECT
         a.id,
         a.reference_id,
         a.status,
         to_char(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
         to_char(a.appointment_time, 'HH24:MI') AS appointment_time,
         a.session_type,
         a.reason_for_visit,
         a.visit_type,
         a.admin_notes,
         a.created_at,
         p.full_name AS patient_name,
         p.age AS patient_age,
         p.gender AS patient_gender,
         p.mobile_number AS patient_mobile,
         p.email AS patient_email,
         dept.id AS department_id,
         dept.name AS department_name,
         svc.id AS service_id,
         svc.title AS service_title,
         doc.id AS doctor_id,
         doc.full_name AS doctor_name,
         doc.qualifications AS doctor_qualifications,
         doc.consultation_fee
       FROM appointments a
       INNER JOIN patients p ON p.id = a.patient_id
       INNER JOIN departments dept ON dept.id = a.department_id
       LEFT JOIN medical_services svc ON svc.id = a.service_id
       LEFT JOIN doctors doc ON doc.id = a.doctor_id
       WHERE ${whereSql}`,
      [paramVal]
    );

    if (apptRes.rowCount === 0) {
      throw new HttpError(404, 'Appointment not found.');
    }

    const row = apptRes.rows[0];

    let history: Array<{
      previousStatus: string | null;
      newStatus: string;
      remarks: string | null;
      changedAt: string;
    }> = [];

    if (admin) {
      const histRes = await query<{
        previous_status: string | null;
        new_status: string;
        remarks: string | null;
        changed_at: string;
      }>(
        `SELECT previous_status, new_status, remarks, changed_at
         FROM appointment_status_history
         WHERE appointment_id = $1
         ORDER BY changed_at DESC`,
        [row.id]
      );
      history = histRes.rows.map((h) => ({
        previousStatus: h.previous_status,
        newStatus: h.new_status,
        remarks: h.remarks,
        changedAt: h.changed_at,
      }));
    }

    res.json({
      appointment: {
        id: row.id,
        referenceId: row.reference_id,
        status: row.status,
        appointmentDate: row.appointment_date,
        appointmentTime: row.appointment_time,
        appointmentTimeLabel: formatTimeLabel(row.appointment_time),
        sessionType: row.session_type,
        reasonForVisit: row.reason_for_visit,
        visitType: row.visit_type,
        ...(admin ? { adminNotes: row.admin_notes } : {}),
        createdAt: row.created_at,
        patientName: row.patient_name,
        age: row.patient_age,
        gender: row.patient_gender,
        mobileNumber: row.patient_mobile,
        email: row.patient_email,
        departmentId: row.department_id,
        serviceId: row.service_id,
        serviceTitle: row.service_title,
        departmentName: row.department_name,
        doctorId: row.doctor_id,
        doctorName: row.doctor_name ?? 'To be assigned by clinic',
        doctorQualifications: row.doctor_qualifications,
        consultationFee:
          row.consultation_fee !== null ? Number(row.consultation_fee) : null,
      },
      ...(admin ? { statusHistory: history } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// Admin status update
appointmentsRouter.patch(
  '/:id/status',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const bodySchema = z.object({
        status: z.enum(APPOINTMENT_STATUSES),
        remarks: z.string().trim().max(400).optional(),
        doctorId: z.coerce.number().int().positive().nullable().optional(),
      });
      const input = bodySchema.parse(req.body);

      const updated = await withTransaction(async (client) => {
        const currentRes = await client.query<{
          id: number;
          status: string;
          department_id: number;
          doctor_id: number | null;
        }>(
          'SELECT id, status, department_id, doctor_id FROM appointments WHERE id = $1 FOR UPDATE',
          [id]
        );
        if (currentRes.rowCount === 0) {
          throw new HttpError(404, 'Appointment not found.');
        }

        const current = currentRes.rows[0];
        let nextDoctorId = current.doctor_id;

        if (input.doctorId !== undefined) {
          if (input.doctorId !== null) {
            const docRes = await client.query<{ department_id: number; is_active: boolean }>(
              'SELECT department_id, is_active FROM doctors WHERE id = $1',
              [input.doctorId]
            );
            if (
              docRes.rowCount === 0 ||
              !docRes.rows[0].is_active ||
              docRes.rows[0].department_id !== current.department_id
            ) {
              throw new HttpError(400, 'Assigned doctor must be active and in the same department.');
            }
          }
          nextDoctorId = input.doctorId;
        }

        const updateRes = await client.query<{
          id: number;
          reference_id: string;
          status: string;
          updated_at: string;
        }>(
          `UPDATE appointments
           SET status = $1,
               doctor_id = $2,
               admin_notes = COALESCE($3, admin_notes),
               updated_at = NOW()
           WHERE id = $4
           RETURNING id, reference_id, status, updated_at`,
          [input.status, nextDoctorId, input.remarks ?? null, id]
        );

        await client.query(
          `INSERT INTO appointment_status_history (
             appointment_id, previous_status, new_status, changed_by_admin_id, remarks
           )
           VALUES ($1, $2, $3, $4, $5)`,
          [
            id,
            current.status,
            input.status,
            req.admin!.id,
            input.remarks ?? `Status changed to ${input.status}`,
          ]
        );

        return updateRes.rows[0];
      });

      res.json({
        message: `Appointment status updated to ${updated.status}.`,
        appointment: {
          id: updated.id,
          referenceId: updated.reference_id,
          status: updated.status,
          updatedAt: updated.updated_at,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// Patient-initiated cancellation using signed booking receipt token + mobile verification
appointmentsRouter.post('/:referenceId/cancel', async (req, res, next) => {
  try {
    const referenceId = req.params.referenceId;
    const tokenHeader = req.headers['x-booking-token'];
    const token = typeof tokenHeader === 'string' ? tokenHeader : '';
    const decoded = verifyBookingReceiptToken(token);

    if (!decoded || decoded.referenceId !== referenceId) {
      throw new HttpError(401, 'Valid booking receipt token is required to cancel.');
    }

    const bodySchema = z.object({
      mobileNumber: z.string().regex(/^[6-9]\d{9}$/),
      reason: z.string().trim().max(300).optional(),
    });
    const input = bodySchema.parse(req.body);

    if (input.mobileNumber !== decoded.mobileNumber) {
      throw new HttpError(403, 'Mobile number does not match booking record.');
    }

    const updated = await withTransaction(async (client) => {
      const apptRes = await client.query<{ id: number; status: string }>(
        `SELECT a.id, a.status
         FROM appointments a
         INNER JOIN patients p ON p.id = a.patient_id
         WHERE a.reference_id = $1 AND p.mobile_number = $2
         FOR UPDATE`,
        [referenceId, input.mobileNumber]
      );
      if (apptRes.rowCount === 0) {
        throw new HttpError(404, 'Matching appointment record not found.');
      }

      const current = apptRes.rows[0];
      if (!['Pending', 'Confirmed'].includes(current.status)) {
        throw new HttpError(409, `Cannot cancel an appointment with status "${current.status}".`);
      }

      await client.query(
        `UPDATE appointments SET status = 'Cancelled', updated_at = NOW() WHERE id = $1`,
        [current.id]
      );

      await client.query(
        `INSERT INTO appointment_status_history (appointment_id, previous_status, new_status, remarks)
         VALUES ($1, $2, 'Cancelled', $3)`,
        [current.id, current.status, input.reason || 'Cancelled by patient']
      );

      return { id: current.id, referenceId, status: 'Cancelled' };
    });

    res.json({ message: 'Appointment cancelled.', appointment: updated });
  } catch (err) {
    next(err);
  }
});
