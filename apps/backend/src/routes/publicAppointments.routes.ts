import { createHash, randomUUID } from 'node:crypto';
import express, { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config/env.js';
import { appendAppointmentToExcel } from '../services/appointmentsExcel.service.js';
import { appendAppointmentToGoogleSheet } from '../services/googleSheets.service.js';

const router = Router();

const cleanText = (max: number) => z.string().trim().min(1).max(max)
  .refine((value) => !/[<>\u0000-\u001f\u007f]/u.test(value), 'Invalid characters');

const appointmentSchema = z.object({
  patientName: cleanText(100).refine((value) => /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(value), 'Enter a valid name'),
  phoneNumber: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{6,19}$/u).transform((value) => value.replace(/[ ()-]/g, '')),
  age: z.number().int().min(0).max(120),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
  reason: cleanText(500).optional(),
  service: cleanText(120),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u).refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, 'Enter a valid date'),
  timeSlot: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/u),
  captchaToken: z.string().trim().min(1).max(4096).optional(),
}).strict();

function isWithinClinicHours(appointmentDate: string, timeSlot: string): boolean {
  const weekday = new Date(`${appointmentDate}T00:00:00.000Z`).getUTCDay();
  const [hours, mins] = timeSlot.split(':').map(Number);
  const minutes = (hours || 0) * 60 + (mins || 0);
  const isMorning = minutes >= 10 * 60 && minutes <= 14 * 60;
  const isEvening = weekday !== 0 && minutes >= 18 * 60 && minutes <= 21 * 60;
  return isMorning || isEvening;
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.PUBLIC_APPOINTMENT_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many booking attempts. Please try again later.' },
});
const idempotencyRecords = new Map<string, { payloadHash: string; referenceId: string; expiresAt: number }>();

router.use(limiter);
router.use((req, res, next) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  if (!req.is('application/json')) {
    res.status(415).json({ error: 'Content-Type must be application/json.' });
    return;
  }
  if (env.NODE_ENV === 'production' && !req.secure) {
    res.status(400).json({ error: 'HTTPS is required.' });
    return;
  }
  next();
});
router.use(express.json({ limit: '16kb', strict: true }));

router.post('/', (req: Request, res: Response) => {
  void handleSubmission(req, res);
});

async function handleSubmission(req: Request, res: Response): Promise<void> {
  const idempotencyKey = req.get('idempotency-key');
  if (!idempotencyKey || !/^[A-Za-z0-9._:-]{16,128}$/u.test(idempotencyKey)) {
    res.status(400).json({ error: 'A valid Idempotency-Key header is required.' });
    return;
  }

  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid appointment details.', details: parsed.error.flatten().fieldErrors });
    return;
  }

  if (!isWithinClinicHours(parsed.data.appointmentDate, parsed.data.timeSlot)) {
    res.status(400).json({ error: 'No appointment can be booked at that time.' });
    return;
  }

  if (env.CAPTCHA_ENABLED && (!env.CAPTCHA_SECRET || !env.CAPTCHA_VERIFY_URL || !parsed.data.captchaToken)) {
    res.status(503).json({ error: 'Appointment booking is temporarily unavailable.' });
    return;
  }

  const idempotencyId = createHash('sha256').update(`${req.ip ?? 'unknown'}:${idempotencyKey}`).digest('hex');
  const appointment = Object.fromEntries(
    Object.entries(parsed.data).filter(([field]) => field !== 'captchaToken')
  );
  const payloadHash = createHash('sha256').update(JSON.stringify(appointment)).digest('hex');
  const now = Date.now();
  for (const [key, record] of idempotencyRecords) {
    if (record.expiresAt <= now) idempotencyRecords.delete(key);
  }
  const previous = idempotencyRecords.get(idempotencyId);
  if (previous) {
    if (previous.payloadHash !== payloadHash) {
      res.status(409).json({ error: 'Idempotency-Key was already used with different appointment details.' });
      return;
    }
    res.status(200).json({
      received: true,
      referenceId: previous.referenceId,
      message: 'Appointment request received. The clinic will confirm availability shortly.',
    });
    return;
  }

  if (env.CAPTCHA_ENABLED) {
    try {
      const form = new URLSearchParams({ secret: env.CAPTCHA_SECRET!, response: parsed.data.captchaToken! });
      if (req.ip) form.set('remoteip', req.ip);
      const verification = await fetch(env.CAPTCHA_VERIFY_URL!, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
        signal: AbortSignal.timeout(5000),
      });
      const result: unknown = await verification.json();
      if (!verification.ok || typeof result !== 'object' || result === null || !('success' in result) || result.success !== true) {
        res.status(400).json({ error: 'CAPTCHA verification failed.' });
        return;
      }
    } catch {
      res.status(503).json({ error: 'Appointment booking is temporarily unavailable.' });
      return;
    }
  }

  const referenceId = `DEV-${randomUUID().slice(0, 8).toUpperCase()}`;
  const submittedAt = new Date().toISOString();

  const entry = {
    referenceId,
    submittedAt,
    patientName: parsed.data.patientName,
    phoneNumber: parsed.data.phoneNumber,
    age: parsed.data.age,
    gender: parsed.data.gender,
    service: parsed.data.service,
    appointmentDate: parsed.data.appointmentDate,
    timeSlot: parsed.data.timeSlot,
    reason: parsed.data.reason,
  };

  await appendAppointmentToExcel(entry);
  await appendAppointmentToGoogleSheet(entry);

  // Development-only console output was requested for testing; never emit patient details in production.
  if (env.NODE_ENV !== 'production') {
    console.info('[development appointment received]', JSON.stringify({ ...parsed.data, captchaToken: undefined, referenceId }));
  }
  idempotencyRecords.set(idempotencyId, { payloadHash, referenceId, expiresAt: now + 24 * 60 * 60 * 1000 });
  res.status(200).json({
    received: true,
    referenceId,
    message: 'Appointment request received. The clinic will confirm availability shortly.',
  });
}

export const publicAppointmentsRouter = router;
