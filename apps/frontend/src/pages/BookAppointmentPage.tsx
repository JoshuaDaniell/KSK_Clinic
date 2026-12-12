import { useEffect, useMemo, useState } from 'react';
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
  ShieldCheck,
  Stethoscope,
  Sun,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingCalendar } from '../components/BookingCalendar';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { CLINIC_INFO } from '../data/clinic';
import { type MedicalServiceItem, OFFICIAL_SERVICES } from '../data/services';
import {
  type ApiAvailabilityResponse,
  type ApiDepartment,
  type ApiDoctor,
  ApiError,
  type ApiTimeSlot,
  type AppointmentRecord,
  api,
} from '../lib/api';

const FALLBACK_DEPARTMENTS: ApiDepartment[] = [
  {
    id: 1,
    slug: 'general-physician',
    name: 'General Medicine',
    shortTitle: 'General Medicine',
    category: 'Primary Care',
    tagline: 'Adult primary & chronic care',
    displayOrder: 1,
  },
  {
    id: 2,
    slug: 'pediatrics',
    name: 'Pediatric Care',
    shortTitle: 'Pediatric Care',
    category: 'Family Care',
    tagline: 'Child & adolescent care',
    displayOrder: 2,
  },
  {
    id: 8,
    slug: 'orthopedics',
    name: 'Orthopedics',
    shortTitle: 'Orthopaedics',
    category: 'Orthopaedic Care',
    tagline: 'Fracture, joint & spine care',
    displayOrder: 8,
  },
  {
    id: 12,
    slug: 'physiotherapy',
    name: 'Physiotherapy & Rehabilitation',
    shortTitle: 'Physiotherapy',
    category: 'Rehabilitation',
    tagline: 'Guided recovery & mobility therapy',
    displayOrder: 12,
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

function isDoctorMatchedForService(
  doc: ApiDoctor,
  service: MedicalServiceItem | null
): boolean {
  if (!service) return true;
  if (service.linkedDepartmentSlug && doc.departmentSlug === service.linkedDepartmentSlug) {
    return true;
  }
  const medicalSlugs = new Set([
    'general-medicine',
    'pediatric-care',
    'geriatric-care',
    'home-visit-consultation',
    'diagnostic-services',
    'rheumatoid-arthritis',
  ]);
  const isMedical = medicalSlugs.has(service.slug);
  const docName = doc.fullName.toLowerCase();
  if (isMedical && docName.includes('fathima')) return true;
  if (!isMedical && docName.includes('meeran')) return true;
  return false;
}

export function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const initialServiceSlug = searchParams.get('service') ?? '';
  const initialDeptSlug = searchParams.get('department') ?? '';
  const initialDoctorIdParam = searchParams.get('doctorId');
  const initialDoctorId = initialDoctorIdParam ? Number(initialDoctorIdParam) : null;

  // Services, Departments, and Doctors from real backend API
  const [departments, setDepartments] = useState<ApiDepartment[]>([]);
  const [services, setServices] = useState<MedicalServiceItem[]>(OFFICIAL_SERVICES);
  const [allDoctors, setAllDoctors] = useState<ApiDoctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);

  // Patient Information fields
  const [visitType, setVisitType] = useState<'New Patient' | 'Previous Patient'>('New Patient');
  const [patientFullName, setPatientFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [email, setEmail] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Selection state
  const [selectedService, setSelectedService] = useState<MedicalServiceItem | null>(
    () =>
      OFFICIAL_SERVICES.find((s) => s.slug === initialServiceSlug) ??
      OFFICIAL_SERVICES[0]
  );
  // undefined = Clinic Assigns Doctor if user wants, or specific ApiDoctor; null = explicit "Let clinic assign"
  const [selectedDoctor, setSelectedDoctor] = useState<ApiDoctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIST());
  const [availability, setAvailability] = useState<ApiAvailabilityResponse | null>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ApiTimeSlot | null>(null);

  // Consent, Validation & Submission
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    appointment: AppointmentRecord;
    receiptToken: string;
  } | null>(null);

  // Load services, internal scheduling departments, and verified doctors from API
  useEffect(() => {
    let active = true;
    setLoadingDoctors(true);
    setDoctorsError(null);

    Promise.all([
      api.getServices().catch(() => ({ services: OFFICIAL_SERVICES })),
      api.getDepartments().catch(() => ({ departments: FALLBACK_DEPARTMENTS })),
      api.getDoctors(),
    ])
      .then(([svcRes, deptRes, docRes]) => {
        if (!active) return;

        const loadedServices =
          svcRes.services.length > 0 ? svcRes.services : OFFICIAL_SERVICES;
        const loadedDepts =
          deptRes.departments.length > 0 ? deptRes.departments : FALLBACK_DEPARTMENTS;

        setServices(loadedServices);
        setDepartments(loadedDepts);
        setAllDoctors(docRes.doctors);

        let targetService =
          loadedServices.find((s) => s.slug === initialServiceSlug) ?? null;

        if (!targetService && initialDeptSlug) {
          targetService =
            loadedServices.find((s) => s.linkedDepartmentSlug === initialDeptSlug) ??
            null;
        }

        if (!targetService && initialDoctorId) {
          const preDoc = docRes.doctors.find((d) => d.id === initialDoctorId);
          if (preDoc) {
            targetService =
              loadedServices.find(
                (s) => s.linkedDepartmentId === preDoc.departmentId
              ) ?? loadedServices[0];
          }
        }

        const chosenService = targetService ?? loadedServices[0];
        setSelectedService(chosenService);

        if (initialDoctorId) {
          const preDoc = docRes.doctors.find((d) => d.id === initialDoctorId) ?? null;
          setSelectedDoctor(preDoc);
        } else {
          const recommended =
            docRes.doctors.find((d) =>
              isDoctorMatchedForService(d, chosenService)
            ) ?? docRes.doctors[0] ?? null;
          setSelectedDoctor(recommended);
        }
      })
      .catch((err) => {
        if (!active) return;
        setAllDoctors([]);
        setDoctorsError(
          err instanceof Error
            ? err.message
            : 'Unable to load clinic doctors from the backend server.'
        );
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [initialDeptSlug, initialDoctorId, initialServiceSlug]);

  // Doctors list ordered so service-relevant doctors appear first
  const orderedDoctors = useMemo(() => {
    if (!selectedService) return allDoctors;
    const matched = allDoctors.filter((d) =>
      isDoctorMatchedForService(d, selectedService)
    );
    const others = allDoctors.filter(
      (d) => !isDoctorMatchedForService(d, selectedService)
    );
    return [...matched, ...others];
  }, [allDoctors, selectedService]);

  // Resolve exact PostgreSQL departmentId matching the selected doctor (or fallback to service link)
  const resolvedDepartmentId = useMemo(() => {
    if (selectedDoctor) return selectedDoctor.departmentId;
    if (selectedService?.linkedDepartmentId) return selectedService.linkedDepartmentId;
    const matchedDept = departments.find(
      (d) => d.slug === selectedService?.linkedDepartmentSlug
    );
    return matchedDept?.id ?? departments[0]?.id ?? 8;
  }, [departments, selectedDoctor, selectedService]);

  // Load real availability slots from backend whenever service, doctor, or date changes
  useEffect(() => {
    if (!selectedDate || (!allDoctors.length && doctorsError)) {
      setAvailability(null);
      return;
    }

    let active = true;
    setLoadingAvailability(true);
    setAvailabilityError(null);
    setSelectedSlot(null);

    api
      .getAvailability({
        departmentId: resolvedDepartmentId,
        doctorId: selectedDoctor ? selectedDoctor.id : null,
        date: selectedDate,
      })
      .then((res) => {
        if (active) setAvailability(res);
      })
      .catch((err) => {
        if (!active) return;
        setAvailability(null);
        setAvailabilityError(
          err instanceof Error
            ? err.message
            : 'Unable to retrieve appointment slot availability from the server.'
        );
      })
      .finally(() => {
        if (active) setLoadingAvailability(false);
      });

    return () => {
      active = false;
    };
  }, [allDoctors.length, doctorsError, resolvedDepartmentId, selectedDate, selectedDoctor]);

  const handleSelectService = (svc: MedicalServiceItem) => {
    setSelectedService(svc);
    setSelectedSlot(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, service: '', timeSlot: '' }));

    if (allDoctors.length > 0) {
      const matched = allDoctors.find((d) => isDoctorMatchedForService(d, svc));
      if (matched) {
        setSelectedDoctor(matched);
      }
    }
  };

  const handleSelectDoctor = (doc: ApiDoctor | null) => {
    setSelectedDoctor(doc);
    setSelectedSlot(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, timeSlot: '' }));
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
    if (!selectedSlot) {
      errors.timeSlot = 'Please select an available time slot.';
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address or leave blank.';
    }
    if (!consentAccepted) {
      errors.consent = 'Please accept the clinic privacy consent before confirming.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateAllFields() || !selectedSlot) {
      setSubmitError('Please review the highlighted fields before confirming your appointment.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.createAppointment({
        patientFullName: patientFullName.trim(),
        age: Number(age),
        gender,
        mobileNumber: mobileNumber.trim(),
        email: email.trim() || undefined,
        departmentId: resolvedDepartmentId,
        serviceId: selectedService && selectedService.id > 0 ? selectedService.id : null,
        doctorId: selectedDoctor ? selectedDoctor.id : null,
        appointmentDate: selectedDate,
        appointmentTime: selectedSlot.time,
        reasonForVisit: reasonForVisit.trim() || undefined,
        visitType,
        consentAccepted: true,
      });

      sessionStorage.setItem(
        `ksk_receipt_${response.appointment.referenceId}`,
        JSON.stringify({
          receiptToken: response.receiptToken,
          appointment: response.appointment,
        })
      );

      setConfirmedBooking({
        appointment: response.appointment,
        receiptToken: response.receiptToken,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setSubmitError(err.message);
        setSelectedSlot(null);
        api
          .getAvailability({
            departmentId: resolvedDepartmentId,
            doctorId: selectedDoctor ? selectedDoctor.id : null,
            date: selectedDate,
          })
          .then((res) => setAvailability(res))
          .catch(() => {});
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
      'K.S.K ORTHOCARE CLINIC - APPOINTMENT CONFIRMATION SLIP',
      '======================================================',
      `Reference ID     : ${appt.referenceId}`,
      `Current Status   : ${appt.status}`,
      `Visit Type       : ${appt.visitType || visitType}`,
      `Patient Name     : ${appt.patientName}`,
      `Mobile Number    : ${appt.mobileNumber}`,
      `Medical Service  : ${appt.serviceTitle || selectedService?.title || appt.departmentName}`,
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
    setSelectedSlot(null);
    setReasonForVisit('');
    setConsentAccepted(false);
    setSubmitError(null);
    setFieldErrors({});
  };

  // Success Confirmation View (inline on the same booking page)
  if (confirmedBooking) {
    const appt = confirmedBooking.appointment;
    return (
      <>
        <PageHero
          title="Appointment Request Received"
          subtitle="Save or print your appointment reference ID for clinic check-in at K.S.K Orthocare Clinic."
          breadcrumbs={[
            { label: 'Book Appointment' },
            { label: appt.referenceId },
          ]}
        />

        <section className="section section--alabaster">
          <div className="container booking-shell">
            <div className="booking-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  paddingBottom: '1.25rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                  <CheckCircle2
                    size={34}
                    style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '2px' }}
                  />
                  <div>
                    <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy)', marginBottom: '0.25rem' }}>
                      Your Appointment Request Has Been Received!
                    </h2>
                    <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
                      Our reception desk reviews pending requests and confirms your consultation slot.
                    </p>
                  </div>
                </div>

                <span
                  className={`status-badge status-badge--${appt.status.replace(/\s+/g, '')}`}
                >
                  {appt.status === 'Pending' ? 'Pending Request' : appt.status}
                </span>
              </div>

              <div className="summary-table" style={{ marginTop: '1.5rem' }}>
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
                  <div className="summary-row__label">Patient & Visit Type</div>
                  <div className="summary-row__value">
                    {appt.patientName} • {appt.visitType || visitType}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Medical Service</div>
                  <div className="summary-row__value">
                    {appt.serviceTitle || selectedService?.title || appt.departmentName}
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

              <div className="booking-footer-actions no-print">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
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
                  <Link
                    to={`/appointment-success/${encodeURIComponent(appt.referenceId)}`}
                    className="btn btn--secondary"
                  >
                    <span>Open Receipt Page</span>
                  </Link>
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
        title="Book an Outpatient Appointment"
        subtitle="Complete your appointment request on one simple page—choose a Medical Service, preferred doctor, date, and available clinic time slot."
        breadcrumbs={[{ label: 'Book Appointment' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <form
            onSubmit={handleSubmitAppointment}
            noValidate
            className="single-booking-layout"
          >
            {/* LEFT COLUMN: STRUCTURED FORM SECTIONS */}
            <div className="single-booking-main">
              {/* SECTION 1: PATIENT INFORMATION */}
              <div className="booking-panel">
                <div className="single-booking-sec-head">
                  <span className="single-booking-sec-num">1</span>
                  <div>
                    <h2 className="booking-panel__title">Patient Information</h2>
                    <p className="booking-panel__subtitle">
                      Enter accurate patient contact details for appointment confirmation.
                    </p>
                  </div>
                </div>

                {/* New vs Previous Patient Toggle */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Patient Visit Type *
                  </span>
                  <div className="visit-type-grid">
                    {(['New Patient', 'Previous Patient'] as const).map((type) => {
                      const active = visitType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setVisitType(type)}
                          className={`visit-type-btn${active ? ' is-selected' : ''}`}
                          aria-pressed={active}
                        >
                          {type === 'New Patient' ? (
                            <UserPlus size={16} aria-hidden="true" />
                          ) : (
                            <UserCheck size={16} aria-hidden="true" />
                          )}
                          <span>{type}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="patient-full-name" className="form-label">
                      Patient Full Name *
                    </label>
                    <input
                      id="patient-full-name"
                      type="text"
                      className={`form-input${fieldErrors.patientFullName ? ' is-invalid' : ''}`}
                      value={patientFullName}
                      onChange={(e) => {
                        setPatientFullName(e.target.value);
                        if (fieldErrors.patientFullName) {
                          setFieldErrors((p) => ({ ...p, patientFullName: '' }));
                        }
                      }}
                      placeholder="e.g., Karthik Subramanian"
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
                      className={`form-input${fieldErrors.mobileNumber ? ' is-invalid' : ''}`}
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
                      Age (Years) *
                    </label>
                    <input
                      id="patient-age"
                      type="number"
                      min={0}
                      max={120}
                      className={`form-input${fieldErrors.age ? ' is-invalid' : ''}`}
                      value={age}
                      onChange={(e) => {
                        setAge(e.target.value);
                        if (fieldErrors.age) setFieldErrors((p) => ({ ...p, age: '' }));
                      }}
                      placeholder="Age"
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
                      className={`form-input${fieldErrors.email ? ' is-invalid' : ''}`}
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

                  <div className="form-field form-field--full">
                    <label htmlFor="visit-reason" className="form-label">
                      Patient Symptoms / Reason for Visit (Optional)
                    </label>
                    <textarea
                      id="visit-reason"
                      rows={3}
                      maxLength={500}
                      className="form-textarea"
                      value={reasonForVisit}
                      onChange={(e) => setReasonForVisit(e.target.value)}
                      placeholder="Briefly describe your symptoms or consultation need..."
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: SELECT MEDICAL SERVICE & DOCTOR */}
              <div className="booking-panel">
                <div className="single-booking-sec-head">
                  <span className="single-booking-sec-num">2</span>
                  <div>
                    <h2 className="booking-panel__title">
                      Select Medical Service & Doctor
                    </h2>
                    <p className="booking-panel__subtitle">
                      Choose your required service and consulting specialist.
                    </p>
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.6rem' }}>
                    Select Medical Service *
                  </label>
                  {fieldErrors.service && (
                    <span className="form-error" style={{ marginBottom: '0.5rem' }}>
                      {fieldErrors.service}
                    </span>
                  )}
                  <div className="single-services-grid">
                    {services.map((svc) => {
                      const isSelected = selectedService?.slug === svc.slug;
                      return (
                        <button
                          key={svc.slug}
                          type="button"
                          onClick={() => handleSelectService(svc)}
                          className={`single-service-pill${isSelected ? ' is-selected' : ''}`}
                          aria-pressed={isSelected}
                        >
                          <span className="single-service-pill__icon">
                            <ServiceIcon slug={svc.slug} size={17} />
                          </span>
                          <span className="single-service-pill__text">
                            <strong>{svc.title}</strong>
                            {svc.subtitle && <small>{svc.subtitle}</small>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.6rem' }}>
                    Select Doctor
                  </label>

                  {doctorsError && (
                    <div className="alert-banner alert-banner--error" role="alert">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Could not load clinic doctors:</strong> {doctorsError}
                      </div>
                    </div>
                  )}

                  {loadingDoctors ? (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                      Loading verified doctors from clinic server...
                    </p>
                  ) : !doctorsError && (
                    <div className="doctor-select-grid">
                      {orderedDoctors.map((doc) => {
                        const isSelected = selectedDoctor?.id === doc.id;
                        const isRecommended = isDoctorMatchedForService(doc, selectedService);
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleSelectDoctor(doc)}
                            className={`doctor-card-option${isSelected ? ' is-selected' : ''}`}
                            aria-pressed={isSelected}
                          >
                            <span className="doctor-avatar">
                              {doc.profileImageUrl ? (
                                <img
                                  src={doc.profileImageUrl}
                                  alt={doc.fullName}
                                  style={{
                                    objectPosition: doc.fullName.toLowerCase().includes('fathima')
                                      ? '53% 16%'
                                      : '60% 18%',
                                  }}
                                />
                              ) : (
                                <Stethoscope size={22} />
                              )}
                            </span>
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.4rem',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <strong
                                  style={{
                                    fontFamily: 'var(--font-display)',
                                    color: 'var(--color-navy)',
                                    fontSize: 'var(--text-base)',
                                  }}
                                >
                                  {doc.fullName}
                                </strong>
                                {isRecommended && (
                                  <span className="doctor-match-tag">Recommended</span>
                                )}
                              </div>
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
                                  marginTop: '0.2rem',
                                }}
                              >
                                {doc.speciality}
                              </span>
                              {doc.consultationFee !== null && (
                                <span
                                  style={{
                                    display: 'inline-block',
                                    marginTop: '0.45rem',
                                    fontSize: 'var(--text-xs)',
                                    fontWeight: 700,
                                    color: 'var(--color-navy)',
                                  }}
                                >
                                  Consultation Fee: ₹{doc.consultationFee.toFixed(0)}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => handleSelectDoctor(null)}
                        className={`doctor-card-option${selectedDoctor === null ? ' is-selected' : ''}`}
                        aria-pressed={selectedDoctor === null}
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
                            Let Clinic Assign Doctor
                          </strong>
                          <span
                            style={{
                              display: 'block',
                              fontSize: 'var(--text-xs)',
                              color: 'var(--color-steel)',
                              marginTop: '0.25rem',
                              lineHeight: 1.5,
                            }}
                          >
                            Our reception team will assign an available specialist based on
                            your selected service.
                          </span>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 3: APPOINTMENT DATE & AVAILABLE TIME SLOTS */}
              <div className="booking-panel">
                <div className="single-booking-sec-head">
                  <span className="single-booking-sec-num">3</span>
                  <div>
                    <h2 className="booking-panel__title">
                      Appointment Date & Available Time Slots
                    </h2>
                    <p className="booking-panel__subtitle">
                      Live availability configured by K.S.K Orthocare Clinic administration.
                    </p>
                  </div>
                </div>

                <div className="datetime-grid">
                  <div>
                    <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                      Appointment Date *
                    </label>
                    <BookingCalendar
                      selectedDate={selectedDate}
                      onSelectDate={(d) => {
                        setSelectedDate(d);
                        setSelectedSlot(null);
                        setFieldErrors((p) => ({ ...p, appointmentDate: '', timeSlot: '' }));
                      }}
                    />
                    {fieldErrors.appointmentDate && (
                      <span className="form-error">{fieldErrors.appointmentDate}</span>
                    )}
                  </div>

                  <div className="slot-panel">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '1rem',
                        paddingBottom: '0.75rem',
                        borderBottom: '1px solid var(--color-border)',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          fontWeight: 700,
                          color: 'var(--color-navy)',
                          fontSize: 'var(--text-sm)',
                        }}
                      >
                        <CalendarDays size={16} style={{ color: 'var(--color-teal)' }} />
                        <span>Slots for {selectedDate}</span>
                      </span>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                        IST (Asia/Kolkata)
                      </span>
                    </div>

                    {fieldErrors.timeSlot && (
                      <div className="alert-banner alert-banner--error" style={{ marginBottom: '0.85rem' }}>
                        <AlertCircle size={16} style={{ flexShrink: 0 }} />
                        <span>{fieldErrors.timeSlot}</span>
                      </div>
                    )}

                    {availabilityError ? (
                      <div className="alert-banner alert-banner--error" role="alert">
                        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                          <strong>Slot availability error:</strong> {availabilityError}
                        </div>
                      </div>
                    ) : loadingAvailability ? (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-steel)' }}>
                        Checking available consultation slots...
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
                            : 'No administrator-configured slots are published yet for this doctor/date. You may select another date or doctor, or call clinic reception at 97914 86151.'}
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
                                    key={slot.time}
                                    type="button"
                                    disabled={!slot.available}
                                    onClick={() => {
                                      setSelectedSlot(slot);
                                      setFieldErrors((p) => ({ ...p, timeSlot: '' }));
                                    }}
                                    className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                  >
                                    <Clock size={12} style={{ marginRight: '4px', verticalAlign: '-1px' }} />
                                    {slot.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {availability.eveningSlots.length > 0 && (
                          <div className="session-block">
                            <p className="session-block__title">
                              <Moon size={16} style={{ color: '#0A2540' }} />
                              <span>Evening Session</span>
                            </p>
                            <div className="slots-grid">
                              {availability.eveningSlots.map((slot) => {
                                const isSelected = selectedSlot?.time === slot.time;
                                return (
                                  <button
                                    key={slot.time}
                                    type="button"
                                    disabled={!slot.available}
                                    onClick={() => {
                                      setSelectedSlot(slot);
                                      setFieldErrors((p) => ({ ...p, timeSlot: '' }));
                                    }}
                                    className={`slot-btn${isSelected ? ' is-selected' : ''}`}
                                  >
                                    <Clock size={12} style={{ marginRight: '4px', verticalAlign: '-1px' }} />
                                    {slot.label}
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
              </div>
            </div>

            {/* RIGHT COLUMN: STICKY LIVE BOOKING SUMMARY & CONFIRM */}
            <aside className="single-booking-sidebar" aria-label="Booking summary">
              <div className="booking-panel single-booking-summary-card">
                <div
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    paddingBottom: '0.9rem',
                    marginBottom: '1.1rem',
                  }}
                >
                  <p className="section-header__eyebrow" style={{ marginBottom: '0.25rem' }}>
                    Booking Summary
                  </p>
                  <h2 style={{ fontSize: 'var(--text-xl)', margin: 0 }}>
                    Review & Confirm
                  </h2>
                </div>

                <dl className="single-summary-list">
                  <div className="single-summary-row">
                    <dt>Visit Type</dt>
                    <dd>{visitType}</dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Patient</dt>
                    <dd>
                      {patientFullName.trim()
                        ? `${patientFullName.trim()}${age ? ` (${age}y, ${gender})` : ''}`
                        : 'Enter patient name'}
                    </dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Mobile</dt>
                    <dd>{mobileNumber.trim() || 'Enter 10-digit number'}</dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Medical Service</dt>
                    <dd style={{ color: 'var(--color-teal-hover)', fontWeight: 700 }}>
                      {selectedService ? selectedService.title : 'Not selected'}
                    </dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Doctor</dt>
                    <dd>
                      {selectedDoctor ? (
                        <div>
                          <div style={{ fontWeight: 700 }}>{selectedDoctor.fullName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--color-steel)' }}>
                            {selectedDoctor.qualifications}
                          </div>
                        </div>
                      ) : (
                        'Let Clinic Assign Doctor'
                      )}
                    </dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Date</dt>
                    <dd>{selectedDate}</dd>
                  </div>
                  <div className="single-summary-row">
                    <dt>Time Slot</dt>
                    <dd style={{ fontWeight: 700, color: selectedSlot ? 'var(--color-navy)' : 'var(--color-steel-muted)' }}>
                      {selectedSlot
                        ? `${selectedSlot.label} (${selectedSlot.session})`
                        : 'Select an open slot'}
                    </dd>
                  </div>
                </dl>

                <label className="consent-box" style={{ marginTop: '1.1rem' }}>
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
                    I consent to K.S.K Orthocare Clinic contacting me regarding this outpatient
                    appointment request and storing my contact details securely.
                  </span>
                </label>
                {fieldErrors.consent && (
                  <span className="form-error" style={{ marginTop: '0.4rem' }}>
                    {fieldErrors.consent}
                  </span>
                )}

                {submitError && (
                  <div
                    className="alert-banner alert-banner--error"
                    role="alert"
                    style={{ marginTop: '1rem', marginBottom: 0 }}
                  >
                    <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn--primary"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: '1.2rem',
                    padding: '0.9rem 1.25rem',
                    fontSize: 'var(--text-base)',
                  }}
                >
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>{submitting ? 'Confirming Appointment...' : 'Confirm Appointment'}</span>
                </button>

                <div
                  style={{
                    marginTop: '1.25rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--color-border)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-steel)',
                    display: 'grid',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                    <MapPin size={14} style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '2px' }} />
                    <span>{CLINIC_INFO.fullAddress}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Phone size={14} style={{ color: 'var(--color-teal)', flexShrink: 0 }} />
                    <a
                      href={CLINIC_INFO.phoneHref}
                      style={{ color: 'var(--color-teal-hover)', fontWeight: 700 }}
                    >
                      Need help? Call {CLINIC_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </form>
        </div>
      </section>
    </>
  );
}
