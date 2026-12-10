import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BookingCalendarProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
}

function getTodayISO(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function BookingCalendar({ selectedDate, onSelectDate }: BookingCalendarProps) {
  const todayISO = useMemo(() => getTodayISO(), []);
  const [todayYear, todayMonth] = todayISO.split('-').map(Number);

  const initialParts = selectedDate
    ? selectedDate.split('-').map(Number)
    : [todayYear, todayMonth];

  const [viewYear, setViewYear] = useState(initialParts[0] || todayYear);
  const [viewMonth, setViewMonth] = useState((initialParts[1] || todayMonth) - 1); // 0-indexed

  const isPrevMonthDisabled =
    viewYear < todayYear || (viewYear === todayYear && viewMonth <= todayMonth - 1);

  const goPrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [viewYear, viewMonth]);

  return (
    <div className="calendar-box" aria-label="Appointment Date Calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goPrevMonth}
          disabled={isPrevMonthDisabled}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="calendar-month-label">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goNextMonth}
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>

      <div className="calendar-days">
        {calendarCells.map((cell, index) => {
          if (!cell.day || !cell.iso) {
            return <span key={`empty-${index}`} />;
          }
          const isPast = cell.iso < todayISO;
          const isSelected = cell.iso === selectedDate;
          const isToday = cell.iso === todayISO;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={isPast}
              onClick={() => onSelectDate(cell.iso!)}
              className={`calendar-day${isSelected ? ' is-selected' : ''}${
                isToday ? ' is-today' : ''
              }`}
              aria-label={`Select ${cell.iso}`}
              aria-pressed={isSelected}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
