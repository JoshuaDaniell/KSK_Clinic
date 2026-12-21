import { env } from '../config/env.js';
import {
  formatAppointmentDate,
  formatSubmittedAt,
  formatTimeSlot,
  type AppointmentExcelEntry,
} from './appointmentsExcel.service.js';

export async function appendAppointmentToGoogleSheet(entry: AppointmentExcelEntry): Promise<void> {
  if (!env.GOOGLE_SHEETS_WEBHOOK_URL) {
    return;
  }

  const response = await fetch(env.GOOGLE_SHEETS_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      secret: env.GOOGLE_SHEETS_WEBHOOK_SECRET,
      ...entry,
      submittedAt: formatSubmittedAt(entry.submittedAt),
      appointmentDate: formatAppointmentDate(entry.appointmentDate),
      timeSlot: formatTimeSlot(entry.timeSlot),
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Google Sheets webhook returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = (await response.json()) as { ok?: boolean; error?: string };
    if (body.ok === false) {
      throw new Error(body.error || 'Google Sheets webhook rejected the appointment');
    }
  }
}
