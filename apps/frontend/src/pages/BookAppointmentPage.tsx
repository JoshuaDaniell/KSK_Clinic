import { useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Moon,
  Phone,
  Printer,
  Sun,
} from 'lucide-react';
import { BookingCalendar } from '../components/BookingCalendar';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import {
  ApiError,
  type AppointmentRecord,
  api,
} from '../lib/api';

function getTodayIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getCurrentMinutesIST(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  const [hours, minutes] = parts.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

function parseTimeToMinutes(timeHHMM: string): number {
  const [hours, minutes] = timeHHMM.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

function formatSlotLabel(timeHHMM: string): string {
  const [hours, minutes] = timeHHMM.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

const MORNING_SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30'];
const EVENING_SLOTS = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];

function getWeekdayFromISO(isoDate: string): number {
  return new Date(`${isoDate}T00:00:00Z`).getUTCDay();
}

function isWithinClinicHours(isoDate: string, timeHHMM: string): boolean {
  if (!isoDate || !/^\d{2}:\d{2}$/.test(timeHHMM)) return false;
  const minutes = parseTimeToMinutes(timeHHMM);
  const isMorning = minutes >= 10 * 60 && minutes <= 14 * 60;
  const isSunday = getWeekdayFromISO(isoDate) === 0;
  const isEvening = !isSunday && minutes >= 18 * 60 && minutes <= 21 * 60;
  return isMorning || isEvening;
}

function isPastTimeForDate(isoDate: string, timeHHMM: string): boolean {
  if (!isoDate || !/^\d{2}:\d{2}$/.test(timeHHMM)) return false;
  if (isoDate !== getTodayIST()) return false;
  return parseTimeToMinutes(timeHHMM) <= getCurrentMinutesIST();
}

export function BookAppointmentPage() {
  // Patient Information fields (at the top)
  const [patientFullName, setPatientFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Date & Time Slot selections
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIST());
  const [requestedTime, setRequestedTime] = useState('');

  // Consent, Validation & Submission
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    appointment: AppointmentRecord;
  } | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  const validateAllFields = (): boolean => {
    const errors: Record<string, string> = {};
    const cleanName = patientFullName.trim();
    const numericAge = Number(age);
    const cleanMobile = mobileNumber.trim();

    if (cleanName.length < 2) {
      errors.patientFullName = 'Enter the patient’s full name (at least 2 characters).';
    } else if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(cleanName)) {
      errors.patientFullName = 'Only letters are allowed in the patient name.';
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (
      age === '' ||
      Number.isNaN(numericAge) ||
      !Number.isInteger(numericAge) ||
      numericAge < 0 ||
      numericAge > 120
    ) {
      errors.age = 'Enter a valid age between 0 and 120.';
    }
    if (!selectedDate) {
      errors.appointmentDate = 'Please select an appointment date.';
    }
    if (!requestedTime) {
      errors.timeSlot = 'Please choose your preferred time.';
    } else if (!isWithinClinicHours(selectedDate, requestedTime)) {
      errors.timeSlot = 'No appointment can be booked at that time.';
    } else if (isPastTimeForDate(selectedDate, requestedTime)) {
      errors.timeSlot = 'No appointment can be booked at that time. Please select an upcoming time.';
    }
    if (!consentAccepted) {
      errors.consent = 'Please accept the clinic privacy consent before booking.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateAllFields() || !requestedTime) {
      setSubmitError('Please review the highlighted fields before booking your appointment.');
      return;
    }

    setSubmitting(true);
    try {
      const combinedReason = reasonForVisit.trim() || undefined;

      idempotencyKey.current ??= crypto.randomUUID();
      const response = await api.submitPublicAppointment({
        patientName: patientFullName.trim(),
        phoneNumber: mobileNumber.trim(),
        age: Number(age),
        gender,
        service: 'General Consultation',
        appointmentDate: selectedDate,
        timeSlot: requestedTime,
        reason: combinedReason,
      }, idempotencyKey.current);

      setConfirmedBooking({
        appointment: {
          id: 0,
          referenceId: response.referenceId,
          status: 'Pending',
          appointmentDate: selectedDate,
          appointmentTime: requestedTime,
          appointmentTimeLabel: new Date(`1970-01-01T${requestedTime}:00`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          sessionType: Number(requestedTime.slice(0, 2)) < 12 ? 'Morning' : 'Evening',
          reasonForVisit: combinedReason ?? null,
          createdAt: new Date().toISOString(),
          patientName: patientFullName.trim(),
          age: Number(age),
          gender,
          mobileNumber: mobileNumber.trim(),
          email: null,
          departmentId: 0,
          departmentName: 'Clinic',
          serviceId: null,
          serviceTitle: 'General Consultation',
          doctorId: null,
          doctorName: 'To be assigned by the clinic',
          doctorQualifications: null,
        },
      });
      idempotencyKey.current = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Unable to submit your appointment request.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadSlip = () => {
    if (!confirmedBooking) return;
    const appt = confirmedBooking.appointment;
    const lines = [
      'K.S.K ORTHOCARE CLINIC - DEVELOPMENT TEST RECEIPT',
      '======================================================',
      `Reference ID     : ${appt.referenceId}`,
      'Current Status   : Development test only; appointment not confirmed',
      `Patient Name     : ${appt.patientName}`,
      `Mobile Number    : ${appt.mobileNumber}`,
      `Doctor           : ${appt.doctorName}`,
      `Appointment Date : ${appt.appointmentDate}`,
      `Appointment Time : ${appt.appointmentTimeLabel} (${appt.sessionType})`,
      `Clinic Address   : ${CLINIC_INFO.fullAddress}`,
      `Clinic Phone     : ${CLINIC_INFO.phoneDisplay}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appt.referenceId}-appointment.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const resetForAnotherBooking = () => {
    setConfirmedBooking(null);
    setPatientFullName('');
    setMobileNumber('');
    setAge('');
    setGender('Male');
    setSelectedDate(getTodayIST());
    setRequestedTime('');
    setReasonForVisit('');
    setConsentAccepted(false);
    setSubmitError(null);
    setFieldErrors({});
    idempotencyKey.current = null;
  };

  // Inline booking success confirmation (no separate confirmation page redirect)
  if (confirmedBooking) {
    const appt = confirmedBooking.appointment;
    return (
      <>
        <PageHero
          title="Book Appointment"
          subtitle="Schedule a consultation with our specialists at K.S.K Orthocare Clinic, Avadi."
          breadcrumbs={[
            { label: 'Book Appointment' },
            { label: appt.referenceId },
          ]}
        />

        <section className="section section--alabaster compact-booking-section">
          <div className="compact-booking-container">
            <div className="compact-booking-card">
              <div className="compact-success-header">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2
                    size={28}
                    style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '2px' }}
                  />
                  <div>
                    <h2
                      style={{
                        fontSize: 'var(--text-xl)',
                        color: 'var(--color-navy)',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Your Appointment Request Was Received for Testing
                    </h2>
                    <p style={{ fontSize: 'var(--text-sm)', margin: 0, color: 'var(--color-steel)' }}>
                      This is a development test acknowledgement only. Your request has not been sent to the clinic or HMS.
                    </p>
                  </div>
                </div>

                <span className="status-badge">Development Test</span>
              </div>

              <div className="summary-table" style={{ marginTop: '1.25rem' }}>
                <div>
                  <div className="summary-row__label">Reference ID</div>
                  <div
                    className="summary-row__value"
                    style={{ fontSize: 'var(--text-lg)', color: 'var(--color-teal-hover)' }}
                  >
                    {appt.referenceId}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Patient</div>
                  <div className="summary-row__value">
                    {appt.patientName}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Consulting Doctor</div>
                  <div className="summary-row__value">{appt.doctorName}</div>
                </div>
                <div>
                  <div className="summary-row__label">Appointment Date</div>
                  <div className="summary-row__value">{appt.appointmentDate}</div>
                </div>
                <div>
                  <div className="summary-row__label">Time Slot</div>
                  <div className="summary-row__value">
                    {appt.appointmentTimeLabel} ({appt.sessionType} Session)
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="summary-row__label">Clinic Address</div>
                  <div className="summary-row__value">
                    {CLINIC_INFO.name}, {CLINIC_INFO.fullAddress}
                  </div>
                </div>
              </div>

              <div className="booking-footer-actions no-print" style={{ marginTop: '1.25rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => window.print()}
                  >
                    <Printer size={15} />
                    <span>Print Confirmation</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={handleDownloadSlip}
                  >
                    <Download size={15} />
                    <span>Download Slip</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetForAnotherBooking}
                  className="btn btn--primary"
                >
                  Book Another Appointment
                </button>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        title="Book Appointment"
        subtitle="Choose a service, appointment date, and preferred time. The clinic will confirm availability."
        breadcrumbs={[{ label: 'Book Appointment' }]}
      />

      <section className="section section--alabaster compact-booking-section">
        <div className="compact-booking-container">
          <form
            onSubmit={handleSubmitAppointment}
            noValidate
            className="compact-booking-card"
          >
            {/* PATIENT INFORMATION */}
            <div className="compact-booking-group compact-booking-group--first">
              <div className="compact-booking-group__head">
                <h2 className="compact-booking-group__title">Patient Information</h2>
                <div className="compact-head-tools">
                  <a href={CLINIC_INFO.phoneHref} className="compact-booking-helpline">
                    <Phone size={13} aria-hidden="true" />
                    <span>{CLINIC_INFO.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="compact-patient-row-primary">
                <div className="form-field">
                  <label htmlFor="patient-full-name" className="form-label">
                    Patient Full Name *
                  </label>
                  <input
                    id="patient-full-name"
                    type="text"
                    className={`form-input compact-input${fieldErrors.patientFullName ? ' is-invalid' : ''}`}
                    value={patientFullName}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setPatientFullName(nextName);
                      const trimmed = nextName.trim();
                      if (trimmed && !/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(trimmed)) {
                        setFieldErrors((p) => ({
                          ...p,
                          patientFullName: 'Only letters are allowed in the patient name.',
                        }));
                      } else if (fieldErrors.patientFullName) {
                        setFieldErrors((p) => ({ ...p, patientFullName: '' }));
                      }
                    }}
                    placeholder="Full name"
                    required
                  />
                  {fieldErrors.patientFullName && (
                    <span className="form-error">{fieldErrors.patientFullName}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="patient-mobile" className="form-label">
                    Mobile Number *
                  </label>
                  <input
                    id="patient-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className={`form-input compact-input${fieldErrors.mobileNumber ? ' is-invalid' : ''}`}
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 10));
                      if (fieldErrors.mobileNumber) {
                        setFieldErrors((p) => ({ ...p, mobileNumber: '' }));
                      }
                    }}
                    placeholder="10-digit mobile number"
                    required
                  />
                  {fieldErrors.mobileNumber && (
                    <span className="form-error">{fieldErrors.mobileNumber}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="patient-age" className="form-label">
                    Age *
                  </label>
                  <input
                    id="patient-age"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className={`form-input compact-input${fieldErrors.age ? ' is-invalid' : ''}`}
                    value={age}
                    onChange={(e) => {
                      setAge(e.target.value.replace(/\D/g, '').slice(0, 3));
                      if (fieldErrors.age) setFieldErrors((p) => ({ ...p, age: '' }));
                    }}
                    placeholder="Years"
                    required
                  />
                  {fieldErrors.age && (
                    <span className="form-error">{fieldErrors.age}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="patient-gender" className="form-label">
                    Gender *
                  </label>
                  <select
                    id="patient-gender"
                    className="form-select compact-input"
                    value={gender}
                    onChange={(e) =>
                      setGender(
                        e.target.value as 'Male' | 'Female' | 'Other' | 'Prefer not to say'
                      )
                    }
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div className="compact-patient-row-secondary">
                <div className="form-field">
                  <label htmlFor="visit-reason" className="form-label">
                    Symptoms / Reason for Visit (Optional)
                  </label>
                  <input
                    id="visit-reason"
                    type="text"
                    maxLength={500}
                    className="form-input compact-input"
                    value={reasonForVisit}
                    onChange={(e) => setReasonForVisit(e.target.value)}
                    placeholder="Briefly describe your symptoms or consultation need"
                  />
                </div>
              </div>
            </div>

            {/* DATE & TIME SLOT SELECTION */}
            <div className="compact-booking-group">
              <div className="compact-booking-group__head">
                <h2 className="compact-booking-group__title">Date &amp; Time Slot</h2>
                <span className="compact-selected-date-pill">
                  <CalendarDays size={13} aria-hidden="true" />
                  <span>{selectedDate}</span>
                </span>
              </div>

              <div className="compact-datetime-split">
                <div className="compact-calendar-col">
                  <BookingCalendar
                    compact
                    selectedDate={selectedDate}
                    onSelectDate={(date) => {
                      if (date !== selectedDate) {
                        setRequestedTime('');
                      }
                      setSelectedDate(date);
                      setFieldErrors((previous) => ({ ...previous, appointmentDate: '', timeSlot: '' }));
                    }}
                  />
                  {fieldErrors.appointmentDate && (
                    <span className="form-error" style={{ marginTop: '0.35rem' }}>
                      {fieldErrors.appointmentDate}
                    </span>
                  )}
                </div>

                <div className="compact-slots-area">
                  {(() => {
                    const isSunday = getWeekdayFromISO(selectedDate) === 0;
                    const outOfHours = Boolean(requestedTime) && !isWithinClinicHours(selectedDate, requestedTime);
                    const pastToday =
                      Boolean(requestedTime) && !outOfHours && isPastTimeForDate(selectedDate, requestedTime);
                    const timeUnavailableMessage = outOfHours
                      ? isSunday
                        ? 'No appointment can be booked at that time. Sunday clinic hours are 10:00 AM – 2:00 PM only.'
                        : 'No appointment can be booked at that time. Clinic hours are 10:00 AM – 2:00 PM and 6:00 PM – 9:00 PM.'
                      : pastToday
                        ? 'No appointment can be booked at that time. Please choose an upcoming slot within clinic hours.'
                        : null;

                    return (
                      <>
                        <div className="compact-slots-header">
                          <label className="compact-slots-heading" htmlFor="requested-time">
                            Preferred time (Clinic hours only)
                          </label>
                          <span className="compact-slots-tz">IST (Asia/Kolkata)</span>
                        </div>

                        <p className="compact-slots-status" style={{ marginBottom: '0.75rem' }}>
                          {isSunday
                            ? 'Sunday availability: Morning 10:00 AM – 2:00 PM (Evening closed)'
                            : 'Mon – Sat availability: Morning 10:00 AM – 2:00 PM & Evening 6:00 PM – 9:00 PM'}
                        </p>

                        <div className="session-block" style={{ marginBottom: '1rem' }}>
                          <div className="session-block__title">
                            <Sun size={15} aria-hidden="true" />
                            <span>Morning Session (10:00 AM – 2:00 PM)</span>
                          </div>
                          <div className="slots-grid">
                            {MORNING_SLOTS.map((slot) => {
                              const disabled = isPastTimeForDate(selectedDate, slot);
                              const isSelected = requestedTime === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={disabled}
                                  className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                  onClick={() => {
                                    setRequestedTime(slot);
                                    setFieldErrors((previous) => ({ ...previous, timeSlot: '' }));
                                  }}
                                >
                                  <span>{formatSlotLabel(slot)}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="session-block" style={{ marginBottom: '1rem' }}>
                          <div className="session-block__title">
                            <Moon size={15} aria-hidden="true" />
                            <span>Evening Session (6:00 PM – 9:00 PM)</span>
                          </div>
                          {isSunday ? (
                            <p className="compact-slots-status" style={{ margin: 0 }}>
                              No evening appointments on Sundays. Please choose a Morning Session time.
                            </p>
                          ) : (
                            <div className="slots-grid">
                              {EVENING_SLOTS.map((slot) => {
                                const disabled = isPastTimeForDate(selectedDate, slot);
                                const isSelected = requestedTime === slot;
                                return (
                                  <button
                                    key={slot}
                                    type="button"
                                    disabled={disabled}
                                    className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                    onClick={() => {
                                      setRequestedTime(slot);
                                      setFieldErrors((previous) => ({ ...previous, timeSlot: '' }));
                                    }}
                                  >
                                    <span>{formatSlotLabel(slot)}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="form-field" style={{ marginBottom: '0.4rem' }}>
                          <label htmlFor="requested-time" className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Clock size={13} aria-hidden="true" />
                            <span>Or pick a custom time within clinic hours</span>
                          </label>
                          <input
                            id="requested-time"
                            type="time"
                            className={`form-input compact-input${fieldErrors.timeSlot || timeUnavailableMessage ? ' is-invalid' : ''}`}
                            value={requestedTime}
                            onChange={(event) => {
                              setRequestedTime(event.target.value);
                              setFieldErrors((previous) => ({ ...previous, timeSlot: '' }));
                            }}
                            required
                          />
                        </div>

                        {(timeUnavailableMessage || fieldErrors.timeSlot) && (
                          <span className="form-error" role="alert">
                            {timeUnavailableMessage ?? fieldErrors.timeSlot}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
            {/* CONSENT & PRIMARY SUBMIT ACTION */}
            <div className="compact-booking-footer">
              {submitError && (
                <div className="alert-banner alert-banner--error" role="alert" style={{ marginBottom: 0 }}>
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="compact-footer-row">
                <div className="compact-footer-meta">
                  <label className="consent-box compact-consent">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => {
                        setConsentAccepted(e.target.checked);
                        if (fieldErrors.consent) {
                          setFieldErrors((p) => ({ ...p, consent: '' }));
                        }
                      }}
                    />
                    <span>
                      I consent to K.S.K Orthocare Clinic contacting me regarding this appointment
                      request and storing my contact details securely.
                    </span>
                  </label>
                  {fieldErrors.consent && (
                    <span className="form-error">{fieldErrors.consent}</span>
                  )}
                  <p className="compact-clinic-address">
                    <MapPin size={13} style={{ color: 'var(--color-teal)', flexShrink: 0 }} />
                    <span>{CLINIC_INFO.fullAddress}</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn--primary compact-submit-btn"
                >
                  {submitting ? 'Booking Appointment...' : 'Book Appointment'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
