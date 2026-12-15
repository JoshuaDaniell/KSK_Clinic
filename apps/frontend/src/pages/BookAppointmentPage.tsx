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
  Stethoscope,
  Sun,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { BookingCalendar } from '../components/BookingCalendar';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import { OFFICIAL_DOCTORS, resolveDoctorSpeciality } from '../data/doctors';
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

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

type ScheduleRule = NonNullable<ApiDoctor['confirmedSchedule']>[number];

function formatScheduleSummary(
  schedule: ScheduleRule[] | undefined,
  hasConfiguredSchedule?: boolean
): string {
  if (schedule && schedule.length > 0) {
    const daySet = Array.from(new Set(schedule.map((s) => s.dayOfWeek))).sort((a, b) => a - b);
    const days = daySet.map((d) => SHORT_WEEKDAYS[d]).filter(Boolean).join(', ');
    const sessions = Array.from(new Set(schedule.map((s) => s.sessionType))).join(' & ');
    return `${days} (${sessions})`;
  }
  if (hasConfiguredSchedule) {
    return 'Online Schedule Active';
  }
  return 'Confirmed via Reception';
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
  const [scheduleBySlug, setScheduleBySlug] = useState<Record<string, ScheduleRule[]>>({});
  const [blockedDatesByDoctor, setBlockedDatesByDoctor] = useState<Record<string, string[]>>({});

  // Patient Information fields (at the top)
  const [visitType, setVisitType] = useState<'New Patient' | 'Previous Patient'>('New Patient');
  const [patientFullName, setPatientFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [email, setEmail] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Service, Doctor, Date & Time Slot selections
  const [selectedService, setSelectedService] = useState<MedicalServiceItem | null>(
    () =>
      OFFICIAL_SERVICES.find((s) => s.slug === initialServiceSlug) ??
      OFFICIAL_SERVICES[0]
  );
  const [selectedDiagnosticSlug, setSelectedDiagnosticSlug] = useState<
    DiagnosticBookingCardItem['slug'] | null
  >(null);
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

  // Load services, departments, and verified doctors from backend API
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

        const normalizedDoctors = docRes.doctors.map((d) => {
          const officialMatch = OFFICIAL_DOCTORS.find(
            (o) =>
              o.slug === d.slug ||
              o.tnmcRegNo === d.tnmcRegNo ||
              o.fullName.toLowerCase() === d.fullName.toLowerCase()
          );
          return {
            ...d,
            speciality: resolveDoctorSpeciality(d.speciality, officialMatch),
          };
        });

        setServices(loadedServices);
        setDepartments(loadedDepts);
        setAllDoctors(normalizedDoctors);

        let targetService =
          loadedServices.find((s) => s.slug === initialServiceSlug) ?? null;

        if (!targetService && initialDeptSlug) {
          targetService =
            loadedServices.find((s) => s.linkedDepartmentSlug === initialDeptSlug) ??
            null;
        }

        if (!targetService && initialDoctorId) {
          const preDoc = normalizedDoctors.find((d) => d.id === initialDoctorId);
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
          const preDoc = normalizedDoctors.find((d) => d.id === initialDoctorId) ?? null;
          setSelectedDoctor(preDoc);
        } else {
          const recommended =
            normalizedDoctors.find((d) =>
              isDoctorMatchedForService(d, chosenService)
            ) ??
            normalizedDoctors[0] ??
            null;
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

  // Fetch doctor's configured weekly schedule (used for dropdown label + calendar weekdays)
  useEffect(() => {
    if (!selectedDoctor?.slug || scheduleBySlug[selectedDoctor.slug]) {
      return;
    }
    let active = true;
    const targetSlug = selectedDoctor.slug;

    api
      .getDoctorBySlug(targetSlug)
      .then((res) => {
        if (!active) return;
        if (res.doctor.confirmedSchedule) {
          setScheduleBySlug((prev) => ({
            ...prev,
            [targetSlug]: res.doctor.confirmedSchedule ?? [],
          }));
        }
      })
      .catch(() => {
        // Gracefully rely on /availability check
      });

    return () => {
      active = false;
    };
  }, [scheduleBySlug, selectedDoctor?.slug]);

  const selectedDiagnosticCard = useMemo(
    () => DIAGNOSTIC_BOOKING_CARDS.find((c) => c.slug === selectedDiagnosticSlug) ?? null,
    [selectedDiagnosticSlug]
  );

  // Dynamic list of doctors relevant to the selected service
  const relevantDoctors = useMemo(() => {
    if (selectedDiagnosticSlug === 'x-ray') {
      const orthoOrAll = allDoctors.filter((d) =>
        d.fullName.toLowerCase().includes('meeran') ||
        isDoctorMatchedForService(d, selectedService)
      );
      return orthoOrAll.length > 0 ? orthoOrAll : allDoctors;
    }
    if (!selectedService) return allDoctors;
    const matched = allDoctors.filter((d) =>
      isDoctorMatchedForService(d, selectedService)
    );
    return matched.length > 0 ? matched : allDoctors;
  }, [allDoctors, selectedDiagnosticSlug, selectedService]);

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

    const docKey = selectedDoctor ? String(selectedDoctor.id) : 'clinic-assign';

    api
      .getAvailability({
        departmentId: resolvedDepartmentId,
        doctorId: selectedDoctor ? selectedDoctor.id : null,
        date: selectedDate,
      })
      .then((res) => {
        if (!active) return;
        setAvailability(res);
        if (res.isBlockedDate) {
          setBlockedDatesByDoctor((prev) => {
            const existing = prev[docKey] ?? [];
            if (existing.includes(selectedDate)) return prev;
            return { ...prev, [docKey]: [...existing, selectedDate] };
          });
        }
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

  const selectedDoctorSchedule = selectedDoctor?.slug
    ? scheduleBySlug[selectedDoctor.slug]
    : undefined;

  const availableWeekdays = useMemo(() => {
    if (!selectedDoctorSchedule || selectedDoctorSchedule.length === 0) return null;
    return Array.from(new Set(selectedDoctorSchedule.map((s) => s.dayOfWeek)));
  }, [selectedDoctorSchedule]);

  const activeBlockedDates = useMemo(() => {
    const docKey = selectedDoctor ? String(selectedDoctor.id) : 'clinic-assign';
    return blockedDatesByDoctor[docKey] ?? [];
  }, [blockedDatesByDoctor, selectedDoctor]);

  const handleSelectDiagnosticCard = (slug: DiagnosticBookingCardItem['slug']) => {
    const card = DIAGNOSTIC_BOOKING_CARDS.find((c) => c.slug === slug);
    if (!card) return;
    const baseService =
      services.find((s) => s.slug === card.linkedServiceSlug) ?? services[0] ?? null;

    setSelectedDiagnosticSlug(slug);
    setSelectedService(baseService);
    setSelectedSlot(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, service: '', timeSlot: '' }));

    if (allDoctors.length > 0) {
      if (slug === 'x-ray') {
        const orthoDoc =
          allDoctors.find((d) => d.fullName.toLowerCase().includes('meeran')) ??
          (baseService
            ? allDoctors.find((d) => isDoctorMatchedForService(d, baseService))
            : undefined);
        if (orthoDoc) {
          setSelectedDoctor(orthoDoc);
        }
      } else if (baseService) {
        const matched = allDoctors.find((d) =>
          isDoctorMatchedForService(d, baseService)
        );
        if (matched) {
          setSelectedDoctor(matched);
        }
      }
    }
  };

  const handleServiceChange = (value: string) => {
    if (value.startsWith('diagnostic:')) {
      const slug = value.replace('diagnostic:', '') as DiagnosticBookingCardItem['slug'];
      handleSelectDiagnosticCard(slug);
      return;
    }

    setSelectedDiagnosticSlug(null);
    const nextService = services.find((s) => s.slug === value) ?? null;
    setSelectedService(nextService);
    setSelectedSlot(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, service: '', timeSlot: '' }));

    if (nextService && allDoctors.length > 0) {
      const matched = allDoctors.filter((d) => isDoctorMatchedForService(d, nextService));
      if (matched.length > 0) {
        const stillMatches = selectedDoctor
          ? matched.some((d) => d.id === selectedDoctor.id)
          : false;
        if (!stillMatches) {
          setSelectedDoctor(matched[0]);
        }
      }
    }
  };

  const handleDoctorChange = (value: string) => {
    setSelectedSlot(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, timeSlot: '' }));

    if (value === 'clinic-assign') {
      setSelectedDoctor(null);
      return;
    }
    const docId = Number(value);
    const found = allDoctors.find((d) => d.id === docId) ?? null;
    setSelectedDoctor(found);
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
      errors.consent = 'Please accept the clinic privacy consent before booking.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateAllFields() || !selectedSlot) {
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
        reasonForVisit: combinedReason,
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
    setSelectedSlot(null);
    setSelectedDiagnosticSlug(null);
    setReasonForVisit('');
    setConsentAccepted(false);
    setSubmitError(null);
    setFieldErrors({});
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
                      Your Appointment Request Has Been Received!
                    </h2>
                    <p style={{ fontSize: 'var(--text-sm)', margin: 0, color: 'var(--color-steel)' }}>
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
                  <div className="summary-row__label">Patient &amp; Visit Type</div>
                  <div className="summary-row__value">
                    {appt.patientName} • {appt.visitType || visitType}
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
        subtitle="Select your consultation service, doctor, date, and preferred time slot."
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
                  <div className="visit-type-inline" role="group" aria-label="Patient visit type">
                    {(['New Patient', 'Previous Patient'] as const).map((type) => {
                      const active = visitType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setVisitType(type)}
                          className={`visit-pill-btn${active ? ' is-selected' : ''}`}
                          aria-pressed={active}
                        >
                          {type === 'New Patient' ? (
                            <UserPlus size={14} aria-hidden="true" />
                          ) : (
                            <UserCheck size={14} aria-hidden="true" />
                          )}
                          <span>{type}</span>
                        </button>
                      );
                    })}
                  </div>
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
                    type="number"
                    min={0}
                    max={120}
                    className={`form-input compact-input${fieldErrors.age ? ' is-invalid' : ''}`}
                    value={age}
                    onChange={(e) => {
                      setAge(e.target.value);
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

            {/* SERVICE & DOCTOR SELECTION */}
            <div className="compact-booking-group">
              <div className="compact-booking-group__head">
                <h2 className="compact-booking-group__title">Service &amp; Doctor</h2>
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
                      {services.map((svc) => (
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

                <div className="form-field">
                  <label htmlFor="doctor-select" className="form-label">
                    Consulting Doctor
                  </label>
                  <select
                    id="doctor-select"
                    className="form-select compact-input"
                    disabled={loadingDoctors}
                    value={selectedDoctor ? String(selectedDoctor.id) : 'clinic-assign'}
                    onChange={(e) => handleDoctorChange(e.target.value)}
                  >
                    {relevantDoctors.map((doc) => {
                      const availText = doc.hasConfiguredSchedule
                        ? 'Online Slots'
                        : 'Reception Confirmed';
                      return (
                        <option key={doc.id} value={String(doc.id)}>
                          {doc.fullName} — {doc.speciality} ({availText})
                        </option>
                      );
                    })}
                    <option value="clinic-assign">
                      Let Clinic Assign Doctor (Reception Confirmed)
                    </option>
                  </select>
                </div>
              </div>

              {doctorsError && (
                <div className="alert-banner alert-banner--error" role="alert" style={{ marginTop: '0.65rem', marginBottom: 0 }}>
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Could not load clinic doctors:</strong> {doctorsError}
                  </div>
                </div>
              )}

              {!doctorsError && !loadingDoctors && (
                <div className="compact-doctor-strip">
                  <div className="compact-doctor-strip__main">
                    <Stethoscope size={15} style={{ color: 'var(--color-teal)', flexShrink: 0 }} />
                    <div>
                      <strong>
                        {selectedDoctor ? selectedDoctor.fullName : 'Clinic-Assigned Specialist'}
                      </strong>
                      <span>
                        {selectedDoctor
                          ? ` • ${selectedDoctor.speciality}`
                          : ` • Specialist assigned for ${selectedService?.title || 'selected service'}`}
                      </span>
                    </div>
                  </div>
                  <span className="compact-doctor-strip__avail">
                    {selectedDoctor
                      ? `Availability: ${formatScheduleSummary(selectedDoctorSchedule, selectedDoctor.hasConfiguredSchedule)}`
                      : 'Availability: Reception Confirmed'}
                  </span>
                </div>
              )}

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
                    availableWeekdays={availableWeekdays}
                    blockedDates={activeBlockedDates}
                    onSelectDate={(d) => {
                      setSelectedDate(d);
                      setSelectedSlot(null);
                      setFieldErrors((p) => ({ ...p, appointmentDate: '', timeSlot: '' }));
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
                    <span className="compact-slots-heading">
                      Available Time Slots ({selectedDate})
                    </span>
                    <span className="compact-slots-tz">IST (Asia/Kolkata)</span>
                  </div>

                  {fieldErrors.timeSlot && (
                    <div
                      className="alert-banner alert-banner--error"
                      style={{ marginBottom: '0.65rem', padding: '0.6rem 0.85rem' }}
                    >
                      <AlertCircle size={15} style={{ flexShrink: 0 }} />
                      <span>{fieldErrors.timeSlot}</span>
                    </div>
                  )}

                  {availabilityError ? (
                    <div className="alert-banner alert-banner--error" role="alert" style={{ marginBottom: 0 }}>
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Slot availability error:</strong> {availabilityError}
                      </div>
                    </div>
                  ) : loadingAvailability ? (
                    <p className="compact-slots-status">
                      Checking available consultation slots...
                    </p>
                  ) : availability?.isBlockedDate ? (
                    <div className="alert-banner alert-banner--info" style={{ marginBottom: 0 }}>
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>
                        {availability.blockedReason ||
                          'Consultations are unavailable on this date. Please select another day.'}
                      </span>
                    </div>
                  ) : !availability ||
                    (availability.morningSlots.length === 0 &&
                      availability.eveningSlots.length === 0) ? (
                    <div className="alert-banner alert-banner--info" style={{ marginBottom: 0 }}>
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>
                        {availability?.scheduleConfigured
                          ? 'No consultation session is scheduled on this weekday. Please pick another date.'
                          : 'No administrator-configured online slots are published for this date yet. Select another date or call reception at 97914 86151.'}
                      </span>
                    </div>
                  ) : (
                    <div className="compact-sessions-stack">
                      {availability.morningSlots.length > 0 && (
                        <div className="compact-session-block">
                          <p className="compact-session-title">
                            <Sun size={14} style={{ color: '#D97706' }} />
                            <span>Morning Session</span>
                          </p>
                          <div className="slots-grid slots-grid--compact">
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
                                  className={`slot-btn slot-btn--compact${isSelected ? ' is-selected' : ''}`}
                                >
                                  <Clock size={12} aria-hidden="true" />
                                  <span>{slot.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {availability.eveningSlots.length > 0 && (
                        <div className="compact-session-block">
                          <p className="compact-session-title">
                            <Moon size={14} style={{ color: '#0A2540' }} />
                            <span>Evening Session</span>
                          </p>
                          <div className="slots-grid slots-grid--compact">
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
                                  className={`slot-btn slot-btn--compact${isSelected ? ' is-selected' : ''}`}
                                >
                                  <Clock size={12} aria-hidden="true" />
                                  <span>{slot.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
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
