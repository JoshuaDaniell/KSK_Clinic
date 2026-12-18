import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { BookingCalendar } from '../components/BookingCalendar';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import { type MedicalServiceItem, OFFICIAL_SERVICES } from '../data/services';
import {
  ApiError,
  type AppointmentRecord,
  api,
} from '../lib/api';

interface DiagnosticBookingCardItem {
  slug: 'laboratory-services' | 'ecg' | 'x-ray';
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  linkedServiceSlug: string;
}

const DIAGNOSTIC_BOOKING_CARDS: DiagnosticBookingCardItem[] = [
  {
    slug: 'laboratory-services',
    title: 'Laboratory Services',
    description: 'Comprehensive laboratory testing and diagnostic services.',
    imageUrl: '/images/services/laboratory-services.jpg',
    imageAlt:
      'Clinical laboratory technologist performing a blood sample test with modern laboratory analyzers',
    linkedServiceSlug: 'diagnostic-services',
  },
  {
    slug: 'ecg',
    title: 'ECG',
    description: 'Accurate heart rhythm monitoring and cardiac assessment.',
    imageUrl: '/images/services/ecg-monitoring.jpg',
    imageAlt:
      'Modern 12-lead ECG monitoring machine showing heart rhythm waveform next to examination bed',
    linkedServiceSlug: 'diagnostic-services',
  },
  {
    slug: 'x-ray',
    title: 'X-Ray',
    description: 'Advanced diagnostic imaging for accurate medical evaluation.',
    imageUrl: '/images/services/xray-imaging.jpg',
    imageAlt:
      'Modern digital X-ray radiology system in a clean diagnostic imaging suite',
    linkedServiceSlug: 'diagnostic-services',
  },
];

function getTodayIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const initialServiceSlug = searchParams.get('service') ?? '';

  // Patient Information fields (at the top)
  const [patientFullName, setPatientFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [email, setEmail] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Service, Doctor, Date & Time Slot selections
  const [selectedService, setSelectedService] = useState<MedicalServiceItem | null>(
    () => OFFICIAL_SERVICES.find((service) => service.slug === initialServiceSlug) ?? OFFICIAL_SERVICES[0] ?? null
  );
  const [selectedDiagnosticSlug, setSelectedDiagnosticSlug] = useState<
    DiagnosticBookingCardItem['slug'] | null
  >(null);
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

  const selectedDiagnosticCard = useMemo(
    () => DIAGNOSTIC_BOOKING_CARDS.find((c) => c.slug === selectedDiagnosticSlug) ?? null,
    [selectedDiagnosticSlug]
  );

  const handleSelectDiagnosticCard = (slug: DiagnosticBookingCardItem['slug']) => {
    const card = DIAGNOSTIC_BOOKING_CARDS.find((c) => c.slug === slug);
    if (!card) return;
    const baseService = OFFICIAL_SERVICES.find((s) => s.slug === card.linkedServiceSlug) ?? OFFICIAL_SERVICES[0] ?? null;

    setSelectedDiagnosticSlug(slug);
    setSelectedService(baseService);
    setRequestedTime('');
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, service: '', timeSlot: '' }));

  };

  const handleServiceChange = (value: string) => {
    if (value.startsWith('diagnostic:')) {
      const slug = value.replace('diagnostic:', '') as DiagnosticBookingCardItem['slug'];
      handleSelectDiagnosticCard(slug);
      return;
    }

    setSelectedDiagnosticSlug(null);
    const nextService = OFFICIAL_SERVICES.find((s) => s.slug === value) ?? null;
    setSelectedService(nextService);
    setRequestedTime('');
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, service: '', timeSlot: '' }));
  };

  const validateAllFields = (): boolean => {
    const errors: Record<string, string> = {};
    const cleanName = patientFullName.trim();
    const numericAge = Number(age);
    const cleanMobile = mobileNumber.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      errors.patientFullName = 'Enter the patient’s full name (at least 2 characters).';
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
    if (!selectedService) {
      errors.service = 'Please select a Medical Service.';
    }
    if (!selectedDate) {
      errors.appointmentDate = 'Please select an appointment date.';
    }
    if (!requestedTime) {
      errors.timeSlot = 'Please choose your preferred time.';
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address or leave blank.';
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
      const diagTag = selectedDiagnosticCard
        ? selectedDiagnosticCard.slug === 'ecg'
          ? 'ECG (Electrocardiogram)'
          : selectedDiagnosticCard.title
        : '';
      const rawReason = reasonForVisit.trim();
      const combinedReason = diagTag
        ? (rawReason ? `[${diagTag}] ${rawReason}` : `Requested Service: ${diagTag}`).slice(
            0,
            500
          )
        : rawReason || undefined;

      idempotencyKey.current ??= crypto.randomUUID();
      const response = await api.submitPublicAppointment({
        patientName: patientFullName.trim(),
        phoneNumber: mobileNumber.trim(),
        age: Number(age),
        gender,
        email: email.trim() || undefined,
        service: selectedDiagnosticCard
          ? `${selectedDiagnosticCard.title} (${selectedService?.title ?? 'Diagnostic Services'})`
          : selectedService?.title ?? 'General Consultation',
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
          email: email.trim() || null,
          departmentId: 0,
          departmentName: 'Clinic',
          serviceId: selectedService?.id ?? null,
          serviceTitle: selectedService?.title ?? 'General Consultation',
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
      `Medical Service  : ${
        selectedDiagnosticCard
          ? `${selectedDiagnosticCard.title} (${appt.serviceTitle || 'Diagnostic Services'})`
          : appt.serviceTitle || selectedService?.title || appt.departmentName
      }`,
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
    setRequestedTime('');
    setSelectedDiagnosticSlug(null);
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
                  <div className="summary-row__label">Medical Service</div>
                  <div className="summary-row__value">
                    {selectedDiagnosticCard
                      ? `${selectedDiagnosticCard.title} (${appt.serviceTitle || 'Diagnostic Services'})`
                      : appt.serviceTitle || selectedService?.title || appt.departmentName}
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
                      setPatientFullName(e.target.value);
                      if (fieldErrors.patientFullName) {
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
                  <label htmlFor="patient-email" className="form-label">
                    Email Address (Optional)
                  </label>
                  <input
                    id="patient-email"
                    type="email"
                    className={`form-input compact-input${fieldErrors.email ? ' is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="name@example.com"
                  />
                  {fieldErrors.email && (
                    <span className="form-error">{fieldErrors.email}</span>
                  )}
                </div>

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

            {/* SERVICE SELECTION */}
            <div className="compact-booking-group">
              <div className="compact-booking-group__head">
                <h2 className="compact-booking-group__title">Medical Service</h2>
              </div>

              <div className="compact-form-grid">
                <div className="form-field">
                  <label htmlFor="medical-service-select" className="form-label">
                    Medical Service *
                  </label>
                  <select
                    id="medical-service-select"
                    className={`form-select compact-input${fieldErrors.service ? ' is-invalid' : ''}`}
                    value={
                      selectedDiagnosticSlug
                        ? `diagnostic:${selectedDiagnosticSlug}`
                        : (selectedService?.slug ?? '')
                    }
                    onChange={(e) => handleServiceChange(e.target.value)}
                  >
                    <optgroup label="Medical Consultations">
                      {OFFICIAL_SERVICES.map((svc) => (
                        <option key={svc.slug} value={svc.slug}>
                          {svc.title}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Diagnostic &amp; Imaging Services">
                      <option value="diagnostic:laboratory-services">
                        Laboratory Services
                      </option>
                      <option value="diagnostic:ecg">
                        ECG (Electrocardiogram)
                      </option>
                      <option value="diagnostic:x-ray">
                        X-Ray
                      </option>
                    </optgroup>
                  </select>
                  {fieldErrors.service && (
                    <span className="form-error">{fieldErrors.service}</span>
                  )}
                </div>

              </div>

              {/* HORIZONTAL DIAGNOSTIC SERVICE CARDS */}
              <div className="diagnostic-cards-subsection">
                <div className="diagnostic-cards-subsection__head">
                  <span className="diagnostic-cards-subsection__label">
                    Diagnostic &amp; Imaging Services
                  </span>
                  <span className="diagnostic-cards-subsection__hint">
                    Click a card below to select directly for your appointment
                  </span>
                </div>

                <div className="diagnostic-booking-cards-grid">
                  {DIAGNOSTIC_BOOKING_CARDS.map((card) => {
                    const isSelected = selectedDiagnosticSlug === card.slug;
                    return (
                      <button
                        key={card.slug}
                        type="button"
                        onClick={() => handleSelectDiagnosticCard(card.slug)}
                        className={`diagnostic-booking-card${isSelected ? ' is-selected' : ''}`}
                        aria-pressed={isSelected}
                      >
                        <div className="diagnostic-booking-card__media">
                          <img
                            src={card.imageUrl}
                            alt={card.imageAlt}
                            loading="lazy"
                          />
                        </div>
                        <div className="diagnostic-booking-card__body">
                          <h3 className="diagnostic-booking-card__title">
                            {card.title}
                          </h3>
                          <p className="diagnostic-booking-card__desc">
                            {card.description}
                          </p>
                          <div className="diagnostic-booking-card__action">
                            {isSelected ? (
                              <>
                                <CheckCircle2 size={15} aria-hidden="true" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <span>Select Service</span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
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
                      setSelectedDate(date);
                      setFieldErrors((previous) => ({ ...previous, appointmentDate: '' }));
                    }}
                  />
                  {fieldErrors.appointmentDate && (
                    <span className="form-error" style={{ marginTop: '0.35rem' }}>
                      {fieldErrors.appointmentDate}
                    </span>
                  )}
                </div>

                <div className="compact-slots-area">
                  <div className="compact-slots-header">
                    <label className="compact-slots-heading" htmlFor="requested-time">
                      Preferred time (requested, subject to clinic confirmation)
                    </label>
                    <span className="compact-slots-tz">IST (Asia/Kolkata)</span>
                  </div>
                  <input
                    id="requested-time"
                    type="time"
                    className={`form-input compact-input${fieldErrors.timeSlot ? ' is-invalid' : ''}`}
                    value={requestedTime}
                    onChange={(event) => {
                      setRequestedTime(event.target.value);
                      setFieldErrors((previous) => ({ ...previous, timeSlot: '' }));
                    }}
                    required
                  />
                  {fieldErrors.timeSlot && <span className="form-error">{fieldErrors.timeSlot}</span>}
                  <p className="compact-slots-status">
                    Choose the time you prefer. The clinic will confirm availability through HMS.
                  </p>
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
