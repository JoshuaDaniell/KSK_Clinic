import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { env } from '../config/env.js';

export interface AppointmentExcelEntry {
  referenceId: string;
  submittedAt: string;
  patientName: string;
  phoneNumber: string;
  age: number;
  gender: string;
  service: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
}

const SHEET_NAME = 'Appointments';

const COLUMNS: Array<{ header: string; key: keyof AppointmentExcelEntry; width: number }> = [
  { header: 'Reference ID', key: 'referenceId', width: 18 },
  { header: 'Submitted At', key: 'submittedAt', width: 24 },
  { header: 'Patient Name', key: 'patientName', width: 24 },
  { header: 'Phone Number', key: 'phoneNumber', width: 18 },
  { header: 'Age', key: 'age', width: 8 },
  { header: 'Gender', key: 'gender', width: 18 },
  { header: 'Appointment Date', key: 'appointmentDate', width: 18 },
  { header: 'Time Slot', key: 'timeSlot', width: 12 },
  { header: 'Reason', key: 'reason', width: 40 },
];

let writeQueue: Promise<void> = Promise.resolve();

export function getAppointmentsExcelPath(): string {
  return env.APPOINTMENTS_EXCEL_PATH
    ? path.resolve(env.APPOINTMENTS_EXCEL_PATH)
    : path.resolve(process.cwd(), 'data', 'appointments.xlsx');
}

function sanitizeCellText(value: string | undefined): string {
  if (!value) return '';
  return /^[=+\-@\t\r]/u.test(value) ? `'${value}` : value;
}

export function formatSubmittedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return sanitizeCellText(value);
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const day = get('day');
  const month = get('month');
  const year = get('year');
  const hour = get('hour');
  const minute = get('minute');
  const dayPeriod = get('dayPeriod').toUpperCase();

  return `${day}/${month}/${year}, ${hour}:${minute} ${dayPeriod}`;
}

export function formatAppointmentDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value.trim());
  if (!match) {
    return sanitizeCellText(value);
  }
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function formatTimeSlot(value: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/u.exec(value.trim());
  if (!match) {
    return sanitizeCellText(value);
  }
  const hours24 = Number(match[1]);
  const minutes = match[2];
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = String(hours24 % 12 || 12).padStart(2, '0');
  return `${hours12}:${minutes} ${period}`;
}

function styleHeaderRow(worksheet: ExcelJS.Worksheet): void {
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0A2540' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
  headerRow.height = 24;
  worksheet.views = [{ state: 'frozen', ySplit: 1 }];
}

async function writeEntryToWorkbook(entry: AppointmentExcelEntry): Promise<string> {
  const filePath = getAppointmentsExcelPath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  let worksheet: ExcelJS.Worksheet | undefined;

  try {
    await fs.access(filePath);
    await workbook.xlsx.readFile(filePath);
    worksheet = workbook.getWorksheet(SHEET_NAME) ?? workbook.worksheets[0];
  } catch {
    // File does not exist yet; a new workbook will be created below.
  }

  if (!worksheet) {
    worksheet = workbook.addWorksheet(SHEET_NAME);
    worksheet.columns = COLUMNS;
    styleHeaderRow(worksheet);
  } else {
    worksheet.columns = COLUMNS;
    for (let col = COLUMNS.length + 1; col <= worksheet.columnCount; col++) {
      worksheet.getColumn(col).values = [];
    }
    styleHeaderRow(worksheet);
  }

  worksheet.addRow([
    sanitizeCellText(entry.referenceId),
    formatSubmittedAt(entry.submittedAt),
    sanitizeCellText(entry.patientName),
    sanitizeCellText(entry.phoneNumber),
    entry.age,
    sanitizeCellText(entry.gender),
    formatAppointmentDate(entry.appointmentDate),
    formatTimeSlot(entry.timeSlot),
    sanitizeCellText(entry.reason),
  ]);

  await workbook.xlsx.writeFile(filePath);
  return filePath;
}

/**
 * Appends a booked appointment row to the Excel workbook sequentially so
 * concurrent requests do not corrupt the .xlsx file.
 */
export function appendAppointmentToExcel(entry: AppointmentExcelEntry): Promise<string> {
  const task = writeQueue.then(() => writeEntryToWorkbook(entry));
  writeQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}
