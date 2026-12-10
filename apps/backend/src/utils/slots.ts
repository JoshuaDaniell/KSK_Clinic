import crypto from 'node:crypto';

export interface AvailabilityRule {
  id: number;
  department_id: number;
  doctor_id: number | null;
  day_of_week: number;
  session_type: 'Morning' | 'Evening';
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
}

export interface TimeSlot {
  time: string; // HH:MM
  label: string; // e.g., 09:30 AM
  session: 'Morning' | 'Evening';
  available: boolean;
  reason?: 'booked' | 'past';
}

export function getClinicTodayDateIST(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

export function getClinicCurrentMinutesIST(): number {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [hh, mm] = formatter.format(new Date()).split(':').map(Number);
  return hh * 60 + mm;
}

export function getDayOfWeekFromISODate(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  // Use UTC noon to avoid any local DST/timezone day shift
  const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return d.getUTCDay();
}

export function timeToMinutes(timeStr: string): number {
  const parts = timeStr.split(':').map(Number);
  return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
}

export function minutesToHHMM(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatTimeLabel(hhmm: string): string {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function expandRulesToSlots(
  rules: AvailabilityRule[],
  bookedTimes: Set<string>,
  targetDate: string
): { morningSlots: TimeSlot[]; eveningSlots: TimeSlot[] } {
  const todayIST = getClinicTodayDateIST();
  const isToday = targetDate === todayIST;
  const nowMinutes = isToday ? getClinicCurrentMinutesIST() : -1;

  const morningMap = new Map<string, TimeSlot>();
  const eveningMap = new Map<string, TimeSlot>();

  for (const rule of rules) {
    const startMin = timeToMinutes(rule.start_time);
    const endMin = timeToMinutes(rule.end_time);
    const step = rule.slot_duration_minutes;

    for (let t = startMin; t + step <= endMin; t += step) {
      const hhmm = minutesToHHMM(t);
      const isPast = isToday && t <= nowMinutes;
      const isBooked = bookedTimes.has(hhmm);

      const slot: TimeSlot = {
        time: hhmm,
        label: formatTimeLabel(hhmm),
        session: rule.session_type,
        available: !isPast && !isBooked,
        ...(isBooked ? { reason: 'booked' } : isPast ? { reason: 'past' } : {}),
      };

      const targetMap = rule.session_type === 'Morning' ? morningMap : eveningMap;
      const existing = targetMap.get(hhmm);
      if (!existing || (!existing.available && slot.available)) {
        targetMap.set(hhmm, slot);
      }
    }
  }

  const sortByTime = (a: TimeSlot, b: TimeSlot) => a.time.localeCompare(b.time);
  return {
    morningSlots: Array.from(morningMap.values()).sort(sortByTime),
    eveningSlots: Array.from(eveningMap.values()).sort(sortByTime),
  };
}

export function generateAppointmentReference(dateStr: string): string {
  const compactDate = dateStr.replace(/-/g, '');
  const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `KSK-${compactDate}-${randomCode}`;
}
