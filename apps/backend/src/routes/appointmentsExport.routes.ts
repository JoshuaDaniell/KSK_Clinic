import { timingSafeEqual } from 'node:crypto';
import fs from 'node:fs/promises';
import { Router, type Request, type Response } from 'express';
import { env } from '../config/env.js';
import { getAppointmentsExcelPath } from '../services/appointmentsExcel.service.js';

const router = Router();

function matchesExportKey(provided: string | undefined, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

router.get('/', async (req: Request, res: Response) => {
  if (!env.APPOINTMENTS_EXPORT_KEY) {
    res.status(404).json({ error: 'Export endpoint is not configured.' });
    return;
  }

  const authHeader = req.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : undefined;
  const headerKey = req.get('x-export-key')?.trim();

  if (
    !matchesExportKey(bearerToken, env.APPOINTMENTS_EXPORT_KEY) &&
    !matchesExportKey(headerKey, env.APPOINTMENTS_EXPORT_KEY)
  ) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const filePath = getAppointmentsExcelPath();
  try {
    await fs.access(filePath);
  } catch {
    res.status(404).json({ error: 'No appointments Excel file has been created yet.' });
    return;
  }

  res.download(filePath, 'appointments.xlsx');
});

export const appointmentsExportRouter = router;
