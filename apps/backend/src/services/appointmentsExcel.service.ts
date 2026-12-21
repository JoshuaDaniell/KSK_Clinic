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
  email?: string;
  service: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
}

const SHEET_NAME = 'Appointments';

const COLUMNS: Array<{ header: string; key: keyof AppointmentExcelEntry; width: number }> = [
  { header: 'Reference ID', key: 'referenceId', width: 18 },
  { header: 'Submitted At', key: 'submittedAt', width: 26 },
  { header: 'Patient Name', key: 'patientName', width: 24 },
  { header: 'Phone Number', key: 'phoneNumber', width: 18 },
  { header: 'Age', key: 'age', width: 8 },
  { header: 'Gender', key: 'gender', width: 18 },
  { header: 'Email', key: 'email', width: 28 },
  { header: 'Service', key: 'service', width: 32 },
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
  }

  worksheet.addRow({
    referenceId: sanitizeCellText(entry.referenceId),
    submittedAt: sanitizeCellText(entry.submittedAt),
    patientName: sanitizeCellText(entry.patientName),
    phoneNumber: sanitizeCellText(entry.phoneNumber),
    age: entry.age,
    gender: sanitizeCellText(entry.gender),
    email: sanitizeCellText(entry.email),
    service: sanitizeCellText(entry.service),
    appointmentDate: sanitizeCellText(entry.appointmentDate),
    timeSlot: sanitizeCellText(entry.timeSlot),
    reason: sanitizeCellText(entry.reason),
  });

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
