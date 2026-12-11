import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Moon,
  Stethoscope,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookingCalendar } from '../components/BookingCalendar';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { type MedicalServiceItem, OFFICIAL_SERVICES } from '../data/services';
import {
  type ApiAvailabilityResponse,
  type ApiDepartment,
  type ApiDoctor,
  ApiError,
  type ApiTimeSlot,
  api,
} from '../lib/api';

type StepNumber = 1 | 2 | 3 | 4 | 5;

const STEPS: Array<{ num: StepNumber; label: string; title: string }> = [
  { num: 1, label: 'Step 1', title: 'Service' },
  { num: 2, label: 'Step 2', title: 'Doctor' },
  { num: 3, label: 'Step 3', title: 'Date & Time' },
  { num: 4, label: 'Step 4', title: 'Patient Info' },
  { num: 5, label: 'Step 5', title: 'Review' },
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
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialServiceSlug = searchParams.get('service') ?? '';
  const initialDeptSlug = searchParams.get('department') ?? '';
  const initialDoctorIdParam = searchParams.get('doctorId');
  const initialDoctorId = initialDoctorIdParam ? Number(initialDoctorIdParam) : null;

  const [step, setStep] = useState<StepNumber>(1);
  const [departments, setDepartments] = useState<ApiDepartment[]>([]);
  const [services, setServices] = useState<MedicalServiceItem[]>(OFFICIAL_SERVICES);
  const [selectedService, setSelectedService] = useState<MedicalServiceItem | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<ApiDepartment | null>(null);

  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  // undefined = not chosen yet, null = Clinic assigns doctor later, ApiDoctor = specific doctor
  const [selectedDoctor, setSelectedDoctor] = useState<ApiDoctor | null | undefined>(undefined);

  const [selectedDate, setSelectedDate] = useState<string>(getTodayIST());
  const [availability, setAvailability] = useState<ApiAvailabilityResponse | null>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ApiTimeSlot | null>(null);

  const [patientFullName, setPatientFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load departments and official services from backend (with static fallback)
  useEffect(() => {
    let active = true;
    const fallbackDepts: ApiDepartment[] = [
      { id: 1, slug: 'general-physician', name: 'General Medicine', shortTitle: 'General Medicine', category: 'Primary Care', tagline: 'Adult primary & chronic care', displayOrder: 1 },
      { id: 2, slug: 'pediatrics', name: 'Pediatric Care', shortTitle: 'Pediatric Care', category: 'Family Care', tagline: 'Child & adolescent care', displayOrder: 2 },
      { id: 8, slug: 'orthopedics', name: 'Orthopaedics & Trauma', shortTitle: 'Orthopaedics', category: 'Orthopaedic Care', tagline: 'Fracture, joint & spine care', displayOrder: 8 },
      { id: 12, slug: 'physiotherapy', name: 'Physiotherapy & Rehabilitation', shortTitle: 'Physiotherapy', category: 'Rehabilitation', tagline: 'Guided recovery & mobility therapy', displayOrder: 12 },
    ];

    Promise.all([
      api.getDepartments().catch(() => ({ departments: fallbackDepts })),
      api.getServices().catch(() => ({ services: OFFICIAL_SERVICES })),
    ]).then(([deptRes, serviceRes]) => {
      if (!active) return;
      const loadedDepts = deptRes.departments.length > 0 ? deptRes.departments : fallbackDepts;
      const loadedServices =
        serviceRes.services.length > 0 ? serviceRes.services : OFFICIAL_SERVICES;
      setDepartments(loadedDepts);
      setServices(loadedServices);

      if (initialServiceSlug) {
        const matchedService = loadedServices.find((s) => s.slug === initialServiceSlug);
        if (matchedService) {
          setSelectedService(matchedService);
          const matchedDept =
            loadedDepts.find((d) => d.id === matchedService.linkedDepartmentId) ||
            loadedDepts.find((d) => d.slug === matchedService.linkedDepartmentSlug) ||
            loadedDepts[0];
          if (matchedDept) {
            setSelectedDepartment(matchedDept);
            setStep(2);
          }
          return;
        }
      }

      if (initialDeptSlug) {
        const matchedDept = loadedDepts.find((d) => d.slug === initialDeptSlug);
        if (matchedDept) {
          setSelectedDepartment(matchedDept);
          setStep(2);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [initialDeptSlug, initialServiceSlug]);

  // Load doctors for selected department
  useEffect(() => {
    if (!selectedDepartment) return;
    let active = true;
    setLoadingDoctors(true);
    setApiError(null);

    api
      .getDoctors({ departmentId: selectedDepartment.id })
      .then((res) => {
        if (!active) return;
        setDoctors(res.doctors);
        if (initialDoctorId && selectedDepartment.slug === initialDeptSlug) {
          const doc = res.doctors.find((d) => d.id === initialDoctorId);
          if (doc) {
            setSelectedDoctor(doc);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setDoctors([]);
        setApiError(
          err instanceof Error
            ? err.message
            : 'Unable to load doctors from the clinic server.'
        );
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDepartment, initialDoctorId, initialDeptSlug]);

  // Load availability when on Step 3 or date/doctor changes
  useEffect(() => {
    if (!selectedDepartment || selectedDoctor === undefined || !selectedDate) return;
    let active = true;
    setLoadingAvailability(true);
    setSelectedSlot(null);
    setApiError(null);

    api
      .getAvailability({
        departmentId: selectedDepartment.id,
        doctorId: selectedDoctor ? selectedDoctor.id : null,
        date: selectedDate,
      })
      .then((res) => {
        if (active) setAvailability(res);
      })
      .catch((err) => {
        if (!active) return;
        setAvailability(null);
        setApiError(
          err instanceof Error ? err.message : 'Could not fetch schedule availability.'
        );
      })
      .finally(() => {
        if (active) setLoadingAvailability(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDepartment, selectedDoctor, selectedDate]);

  const handleSelectService = (svc: MedicalServiceItem) => {
    const resolvedDept =
      departments.find((d) => d.id === svc.linkedDepartmentId) ||
      departments.find((d) => d.slug === svc.linkedDepartmentSlug) ||
      departments[0] ||
      null;

    setSelectedService(svc);
    setSelectedDepartment(resolvedDept);
    setSelectedDoctor(undefined);
    setSelectedSlot(null);
    setApiError(null);
    if (resolvedDept) {
      setStep(2);
    }
  };

  const handleSelectDoctor = (doc: ApiDoctor | null) => {
    setSelectedDoctor(doc);
    setSelectedSlot(null);
    setApiError(null);
    setStep(3);
  };

  const validatePatientForm = (): boolean => {
    const errors: Record<string, string> = {};
    const cleanName = patientFullName.trim();
    const numericAge = Number(age);
    const cleanMobile = mobileNumber.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      errors.patientFullName = 'Please enter the patient’s full name (at least 2 characters).';
    }
    if (age === '' || Number.isNaN(numericAge) || !Number.isInteger(numericAge) || numericAge < 0 || numericAge > 120) {
      errors.age = 'Please enter a valid age between 0 and 120.';
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address or leave blank.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (validatePatientForm()) {
      setApiError(null);
      setStep(5);
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedDepartment || selectedDoctor === undefined || !selectedSlot) return;
    if (!consentAccepted) {
      setApiError('Please accept the clinic privacy consent checkbox before confirming.');
      return;
    }

    setSubmitting(true);
    setApiError(null);

    try {
      const response = await api.createAppointment({
        patientFullName: patientFullName.trim(),
        age: Number(age),
        gender,
        mobileNumber: mobileNumber.trim(),
        email: email.trim() || undefined,
        departmentId: selectedDepartment.id,
        serviceId: selectedService && selectedService.id > 0 ? selectedService.id : null,
        doctorId: selectedDoctor ? selectedDoctor.id : null,
        appointmentDate: selectedDate,
        appointmentTime: selectedSlot.time,
        reasonForVisit: reasonForVisit.trim() || undefined,
        consentAccepted: true,
      });

      // Persist receipt token & confirmation in sessionStorage so refreshing Success Page stays synced with PostgreSQL
      sessionStorage.setItem(
        `ksk_receipt_${response.appointment.referenceId}`,
        JSON.stringify({
          receiptToken: response.receiptToken,
          appointment: response.appointment,
        })
      );

      navigate(`/appointment-success/${encodeURIComponent(response.appointment.referenceId)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setApiError(err.message);
        setSelectedSlot(null);
        // Refresh availability slots and send user back to Step 3 to pick another open slot
        setStep(3);
        api
          .getAvailability({
            departmentId: selectedDepartment.id,
            doctorId: selectedDoctor ? selectedDoctor.id : null,
            date: selectedDate,
          })
          .then((res) => setAvailability(res))
          .catch(() => {});
      } else {
        setApiError(
          err instanceof Error
            ? err.message
            : 'Unable to submit your appointment request. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        title="Book an Outpatient Appointment"
        subtitle="Schedule your consultation across our official Medical Services at K.S.K Orthocare Clinic, Avadi."
        breadcrumbs={[{ label: 'Book Appointment' }]}
      />

      <section className="section section--alabaster">
        <div className="container booking-shell">
          {/* Progress Indicator */}
          <nav className="stepper" aria-label="Appointment booking progress">
            {STEPS.map((item) => {
              const isActive = step === item.num;
              const isCompleted = step > item.num;
              const canJumpBack = item.num < step;

              return (
                <button
                  key={item.num}
                  type="button"
                  disabled={!canJumpBack && !isActive}
                  onClick={() => {
                    if (canJumpBack) setStep(item.num);
                  }}
                  className={`stepper__item${isActive ? ' is-active' : ''}${
                    isCompleted ? ' is-completed' : ''
                  }`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="stepper__badge">
                    {isCompleted ? <Check size={14} aria-hidden="true" /> : item.num}
                  </span>
                  <span className="stepper__meta">
                    <span className="stepper__step-label">{item.label}</span>
                    <span className="stepper__step-title">{item.title}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {apiError && (
            <div className="alert-banner alert-banner--error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{apiError}</span>
            </div>
          )}

          <div className="booking-panel">
            {/* STEP 1: SELECT MEDICAL SERVICE */}
            {step === 1 && (
              <div>
                <div className="booking-panel__header">
                  <div>
                    <h2 className="booking-panel__title">Step 1: Select Medical Service</h2>
                    <p className="booking-panel__subtitle">
                      Choose the medical service you would like to consult for at K.S.K Orthocare Clinic.
                    </p>
                  </div>
                </div>

                <div className="select-dept-grid">
                  {services.map((svc) => {
                    const isSelected = selectedService?.slug === svc.slug;
                    return (
                      <button
                        key={svc.slug}
                        type="button"
                        onClick={() => handleSelectService(svc)}
                        className={`select-card${isSelected ? ' is-selected' : ''}`}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            marginBottom: '0.75rem',
                          }}
                        >
                          <span className="dept-card__icon">
                            <ServiceIcon slug={svc.slug} size={20} />
                          </span>
                          {svc.subtitle && (
                            <span className="dept-card__category">{svc.subtitle}</span>
                          )}
                        </div>
                        <strong
                          style={{
                            fontFamily: 'var(--font-display)',
                            color: 'var(--color-navy)',
                            fontSize: 'var(--text-base)',
                            marginBottom: '0.3rem',
                          }}
                        >
                          {svc.title}
                        </strong>
                        <span
                          style={{
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-steel)',
                            lineHeight: 1.5,
                          }}
                        >
                          {svc.shortDescription}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: SELECT DOCTOR */}
            {step === 2 && selectedDepartment && (
              <div>
                <div className="booking-panel__header">
                  <div>
                    <h2 className="booking-panel__title">
                      Step 2: Select Doctor — {selectedService ? selectedService.title : selectedDepartment.name}
                    </h2>
                    <p className="booking-panel__subtitle">
                      Choose a preferred consultant or allow the clinic desk to assign an available doctor.
                    </p>
                  </div>
                </div>

                {loadingDoctors ? (
                  <p style={{ fontSize: 'var(--text-sm)' }}>Loading clinic specialists...</p>
                ) : (
                  <div className="doctor-select-grid">
                    {doctors.map((doc) => {
                      const isSelected = selectedDoctor?.id === doc.id;
                      const initials = doc.fullName
                        .replace(/^Dr\.?\s*/i, '')
                        .split(' ')
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join('')
                        .toUpperCase();

                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => handleSelectDoctor(doc)}
                          className={`doctor-card-option${isSelected ? ' is-selected' : ''}`}
                        >
                          <span className="doctor-avatar">
                            {doc.profileImageUrl ? (
                              <img src={doc.profileImageUrl} alt={doc.fullName} />
                            ) : (
                              initials || <Stethoscope size={22} />
                            )}
                          </span>
                          <div style={{ flex: 1 }}>
                            <strong
                              style={{
                                display: 'block',
                                fontFamily: 'var(--font-display)',
                                color: 'var(--color-navy)',
                                fontSize: 'var(--text-base)',
                              }}
                            >
                              {doc.fullName}
                            </strong>
                            <span
                              style={{
                                display: 'block',
                                fontSize: 'var(--text-xs)',
                                fontWeight: 600,
                                color: 'var(--color-teal-hover)',
                                marginTop: '0.15rem',
                              }}
                            >
                              {doc.qualifications}
                            </span>
                            <span
                              style={{
                                display: 'block',
                                fontSize: 'var(--text-xs)',
                                color: 'var(--color-steel)',
                                marginTop: '0.25rem',
                              }}
                            >
                              {doc.speciality}
                            </span>
                            {doc.consultationFee !== null && (
                              <span
                                style={{
                                  display: 'inline-block',
                                  marginTop: '0.5rem',
                                  fontSize: 'var(--text-xs)',
                                  fontWeight: 700,
                                  color: 'var(--color-navy)',
                                  backgroundColor: 'var(--color-alabaster)',
                                  border: '1px solid var(--color-border)',
                                  padding: '0.2rem 0.5rem',
                                  borderRadius: 'var(--radius-sm)',
                                }}
                              >
                                Consultation Fee: ₹{doc.consultationFee.toFixed(0)}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}

                    {/* Assign doctor later option */}
                    <button
                      type="button"
                      onClick={() => handleSelectDoctor(null)}
                      className={`doctor-card-option${
                        selectedDoctor === null ? ' is-selected' : ''
                      }`}
                    >
                      <span
                        className="doctor-avatar"
                        style={{ backgroundColor: 'var(--color-teal)' }}
                      >
                        <UserCheck size={24} />
                      </span>
                      <div>
                        <strong
                          style={{
                            display: 'block',
                            fontFamily: 'var(--font-display)',
                            color: 'var(--color-navy)',
                            fontSize: 'var(--text-base)',
                          }}
                        >
                          Let Clinic Assign Doctor Later
                        </strong>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-steel)',
                            marginTop: '0.3rem',
                            lineHeight: 1.5,
                          }}
                        >
                          {doctors.length === 0
                            ? 'No individual doctor profile is listed yet for this service area—book using clinic-configured hours and our reception desk will assign a verified specialist.'
                            : 'Prefer the earliest available specialist? Choose this option and our clinic desk will assign the consulting doctor.'}
                        </span>
                      </div>
                    </button>
                  </div>
                )}

                <div className="booking-footer-actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft size={15} />
                    <span>Change Medical Service</span>
                  </button>
                  {selectedDoctor !== undefined && (
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => setStep(3)}
                    >
                      <span>Continue to Date & Time</span>
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: SELECT DATE & TIME */}
            {step === 3 && selectedDepartment && selectedDoctor !== undefined && (
              <div>
                <div className="booking-panel__header">
                  <div>
                    <h2 className="booking-panel__title">Step 3: Select Date & Time</h2>
                    <p className="booking-panel__subtitle">
                      {selectedService ? selectedService.title : selectedDepartment.name} •{' '}
                      {selectedDoctor ? selectedDoctor.fullName : 'Clinic Assigned Specialist'}
                    </p>
                  </div>
                </div>

                <div className="datetime-grid">
                  <div>
                    <p
                      className="form-label"
                      style={{ marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                      <CalendarDays size={15} />
                      <span>Choose Appointment Date</span>
                    </p>
                    <BookingCalendar
                      selectedDate={selectedDate}
                      onSelectDate={(iso) => setSelectedDate(iso)}
                    />
                  </div>

                  <div>
                    <p
                      className="form-label"
                      style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                      <Clock size={15} />
                      <span>Available Slots on {selectedDate}</span>
                    </p>

                    {loadingAvailability ? (
                      <p style={{ fontSize: 'var(--text-sm)' }}>
                        Checking administrator-configured slots...
                      </p>
                    ) : availability?.isBlockedDate ? (
                      <div className="alert-banner alert-banner--info">
                        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>
                          {availability.blockedReason ||
                            'Consultations are unavailable on this date. Please select another day.'}
                        </span>
                      </div>
                    ) : !availability ||
                      (availability.morningSlots.length === 0 &&
                        availability.eveningSlots.length === 0) ? (
                      <div className="alert-banner alert-banner--info">
                        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>
                          {availability?.scheduleConfigured
                            ? 'No consultation session is scheduled on this weekday. Please pick another date from the calendar.'
                            : 'No administrator-configured clinic schedule is currently open for this selection. Please check another date or contact the clinic reception.'}
                        </span>
                      </div>
                    ) : (
                      <>
                        {availability.morningSlots.length > 0 && (
                          <div className="session-block">
                            <p className="session-block__title">
                              <Sun size={16} style={{ color: '#D97706' }} />
                              <span>Morning Session</span>
                            </p>
                            <div className="slots-grid">
                              {availability.morningSlots.map((slot) => {
                                const isSelected = selectedSlot?.time === slot.time;
                                return (
                                  <button
                                    key={`morning-${slot.time}`}
                                    type="button"
                                    disabled={!slot.available}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                  >
                                    <span>{slot.label}</span>
                                    {!slot.available && (
                                      <span className="slot-btn__tag">
                                        {slot.reason === 'booked' ? 'Booked' : 'Past'}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {availability.eveningSlots.length > 0 && (
                          <div className="session-block">
                            <p className="session-block__title">
                              <Moon size={16} style={{ color: 'var(--color-navy)' }} />
                              <span>Evening Session</span>
                            </p>
                            <div className="slots-grid">
                              {availability.eveningSlots.map((slot) => {
                                const isSelected = selectedSlot?.time === slot.time;
                                return (
                                  <button
                                    key={`evening-${slot.time}`}
                                    type="button"
                                    disabled={!slot.available}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                  >
                                    <span>{slot.label}</span>
                                    {!slot.available && (
                                      <span className="slot-btn__tag">
                                        {slot.reason === 'booked' ? 'Booked' : 'Past'}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="booking-footer-actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setStep(2)}
                  >
                    <ArrowLeft size={15} />
                    <span>Change Doctor</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!selectedSlot}
                    onClick={() => setStep(4)}
                  >
                    <span>Continue to Patient Details</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: PATIENT INFORMATION */}
            {step === 4 && selectedDepartment && selectedSlot && (
              <form onSubmit={handleProceedToReview} noValidate>
                <div className="booking-panel__header">
                  <div>
                    <h2 className="booking-panel__title">Step 4: Patient Information</h2>
                    <p className="booking-panel__subtitle">
                      Enter the patient’s registration details for your outpatient visit.
                    </p>
                  </div>
                </div>

                <div className="summary-table" style={{ marginBottom: '1.5rem' }}>
                  <div>
                    <div className="summary-row__label">Medical Service</div>
                    <div className="summary-row__value">
                      {selectedService ? selectedService.title : selectedDepartment.name}
                    </div>
                  </div>
                  <div>
                    <div className="summary-row__label">Doctor</div>
                    <div className="summary-row__value">
                      {selectedDoctor ? selectedDoctor.fullName : 'To be assigned by clinic'}
                    </div>
                  </div>
                  <div>
                    <div className="summary-row__label">Appointment Date</div>
                    <div className="summary-row__value">{selectedDate}</div>
                  </div>
                  <div>
                    <div className="summary-row__label">Appointment Time</div>
                    <div className="summary-row__value">
                      {selectedSlot.label} ({selectedSlot.session})
                    </div>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="patient-name" className="form-label">
                      Patient Full Name *
                    </label>
                    <input
                      id="patient-name"
                      type="text"
                      className="form-input"
                      value={patientFullName}
                      onChange={(e) => setPatientFullName(e.target.value)}
                      placeholder="Enter patient's full name"
                      required
                    />
                    {formErrors.patientFullName && (
                      <span className="form-error">{formErrors.patientFullName}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="patient-mobile" className="form-label">
                      Mobile Number *
                    </label>
                    <input
                      id="patient-mobile"
                      type="tel"
                      className="form-input"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number"
                      required
                    />
                    {formErrors.mobileNumber && (
                      <span className="form-error">{formErrors.mobileNumber}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="patient-age" className="form-label">
                      Age (Years) *
                    </label>
                    <input
                      id="patient-age"
                      type="number"
                      min={0}
                      max={120}
                      className="form-input"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g., 38"
                      required
                    />
                    {formErrors.age && <span className="form-error">{formErrors.age}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="patient-gender" className="form-label">
                      Gender *
                    </label>
                    <select
                      id="patient-gender"
                      className="form-select"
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

                  <div className="form-field form-field--full">
                    <label htmlFor="patient-email" className="form-label">
                      Email Address (Optional)
                    </label>
                    <input
                      id="patient-email"
                      type="email"
                      className="form-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                    {formErrors.email && <span className="form-error">{formErrors.email}</span>}
                  </div>

                  <div className="form-field form-field--full">
                    <label htmlFor="visit-reason" className="form-label">
                      Reason for Visit (Optional)
                    </label>
                    <textarea
                      id="visit-reason"
                      rows={3}
                      maxLength={500}
                      className="form-textarea"
                      value={reasonForVisit}
                      onChange={(e) => setReasonForVisit(e.target.value)}
                      placeholder="Briefly describe your consultation need (avoid sharing sensitive medical history)"
                    />
                  </div>
                </div>

                <div className="booking-footer-actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setStep(3)}
                  >
                    <ArrowLeft size={15} />
                    <span>Change Date & Time</span>
                  </button>
                  <button type="submit" className="btn btn--primary">
                    <span>Review Appointment</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 5: REVIEW AND CONFIRM */}
            {step === 5 && selectedDepartment && selectedSlot && (
              <div>
                <div className="booking-panel__header">
                  <div>
                    <h2 className="booking-panel__title">Step 5: Review and Confirm</h2>
                    <p className="booking-panel__subtitle">
                      Verify your appointment details carefully before submitting your request.
                    </p>
                  </div>
                </div>

                <div className="summary-table">
                  <div>
                    <div className="summary-row__label">Patient Name</div>
                    <div className="summary-row__value">
                      {patientFullName.trim()} ({age} yrs, {gender})
                    </div>
                  </div>
                  <div>
                    <div className="summary-row__label">Contact Number</div>
                    <div className="summary-row__value">{mobileNumber.trim()}</div>
                  </div>
                  <div>
                    <div className="summary-row__label">Medical Service</div>
                    <div className="summary-row__value">
                      {selectedService ? selectedService.title : selectedDepartment.name}
                    </div>
                  </div>
                  <div>
                    <div className="summary-row__label">Doctor</div>
                    <div className="summary-row__value">
                      {selectedDoctor ? (
                        <>
                          {selectedDoctor.fullName}
                          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-steel)' }}>
                            {selectedDoctor.qualifications}
                          </div>
                        </>
                      ) : (
                        'To be assigned by clinic'
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="summary-row__label">Appointment Date</div>
                    <div className="summary-row__value">{selectedDate}</div>
                  </div>
                  <div>
                    <div className="summary-row__label">Appointment Time</div>
                    <div className="summary-row__value">
                      {selectedSlot.label} ({selectedSlot.session} Session)
                    </div>
                  </div>
                  {selectedDoctor?.consultationFee !== null &&
                    selectedDoctor?.consultationFee !== undefined && (
                      <div>
                        <div className="summary-row__label">Consultation Fee</div>
                        <div className="summary-row__value">
                          ₹{selectedDoctor.consultationFee.toFixed(0)}
                        </div>
                      </div>
                    )}
                  {reasonForVisit.trim() && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div className="summary-row__label">Reason for Visit</div>
                      <div className="summary-row__value">{reasonForVisit.trim()}</div>
                    </div>
                  )}
                </div>

                <label className="consent-box">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                  />
                  <span>
                    I consent to K.S.K Orthocare Clinic storing my contact and
                    appointment request details solely to coordinate this outpatient
                    consultation.
                  </span>
                </label>

                <div className="booking-footer-actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setStep(4)}
                  >
                    <ArrowLeft size={15} />
                    <span>Edit Details</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={submitting || !consentAccepted}
                    onClick={handleConfirmBooking}
                  >
                    <span>{submitting ? 'Confirming Request...' : 'Confirm Appointment'}</span>
                    <Check size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
