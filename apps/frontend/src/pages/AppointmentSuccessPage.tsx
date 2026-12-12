import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  PhoneCall,
  Printer,
  XCircle,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { CLINIC_INFO } from '../data/clinic';
import { type AppointmentRecord, api } from '../lib/api';

export function AppointmentSuccessPage() {
  const { referenceId } = useParams<{ referenceId: string }>();
  const [appointment, setAppointment] = useState<AppointmentRecord | null>(null);
  const [receiptToken, setReceiptToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!referenceId) return;
    const raw = sessionStorage.getItem(`ksk_receipt_${referenceId}`);
    if (!raw) {
      setError('No local confirmation token was found for this reference ID.');
      setLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as {
        receiptToken: string;
        appointment: AppointmentRecord;
      };
      setReceiptToken(parsed.receiptToken);
      setAppointment(parsed.appointment);

      // Re-fetch live persisted state from PostgreSQL so page refresh always reflects current status
      api
        .getAppointmentByReference(referenceId, parsed.receiptToken)
        .then((res) => {
          setAppointment(res.appointment);
          sessionStorage.setItem(
            `ksk_receipt_${referenceId}`,
            JSON.stringify({
              receiptToken: parsed.receiptToken,
              appointment: res.appointment,
            })
          );
        })
        .catch(() => {
          // Keep cached state if server briefly unreachable
        })
        .finally(() => setLoading(false));
    } catch {
      setError('Saved confirmation receipt could not be read.');
      setLoading(false);
    }
  }, [referenceId]);

  const handleDownload = () => {
    if (!appointment) return;
    const lines = [
      'K.S.K ORTHOCARE CLINIC - APPOINTMENT CONFIRMATION SLIP',
      '======================================================',
      `Reference ID     : ${appointment.referenceId}`,
      `Current Status   : ${appointment.status}`,
      `Patient Name     : ${appointment.patientName}`,
      `Mobile Number    : ${appointment.mobileNumber}`,
      `Medical Service  : ${appointment.serviceTitle || appointment.departmentName}`,
      `Doctor           : ${appointment.doctorName}`,
      `Appointment Date : ${appointment.appointmentDate}`,
      `Appointment Time : ${appointment.appointmentTimeLabel} (${appointment.sessionType})`,
      `Clinic Address   : ${CLINIC_INFO.fullAddress}`,
      '',
      'Note: Requests with status "Pending" are confirmed by our clinic desk.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appointment.referenceId}-appointment.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCancelRequest = async () => {
    if (!appointment || !receiptToken) return;
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    setCancelling(true);
    setError(null);
    try {
      await api.cancelAppointmentByPatient(
        appointment.referenceId,
        receiptToken,
        appointment.mobileNumber,
        'Cancelled by patient from confirmation page'
      );
      const refreshed = await api.getAppointmentByReference(
        appointment.referenceId,
        receiptToken
      );
      setAppointment(refreshed.appointment);
      sessionStorage.setItem(
        `ksk_receipt_${appointment.referenceId}`,
        JSON.stringify({ receiptToken, appointment: refreshed.appointment })
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to cancel appointment.'
      );
    } finally {
      setCancelling(false);
    }
  };

  const renderStatusBanner = (appt: AppointmentRecord) => {
    if (appt.status === 'Confirmed') {
      return (
        <div className="alert-banner alert-banner--info" style={{ marginTop: '1rem' }}>
          <CheckCircle2 size={18} style={{ color: 'var(--color-teal)', flexShrink: 0 }} />
          <span>
            <strong>Confirmed Appointment:</strong> Your consultation slot has been
            confirmed by the clinic administration.
          </span>
        </div>
      );
    }
    if (appt.status === 'Cancelled' || appt.status === 'Rejected') {
      return (
        <div className="alert-banner alert-banner--error" style={{ marginTop: '1rem' }}>
          <XCircle size={18} style={{ flexShrink: 0 }} />
          <span>
            <strong>{appt.status}:</strong> This appointment is no longer active. You
            may book a new slot anytime.
          </span>
        </div>
      );
    }
    return (
      <div
        className="alert-banner"
        style={{
          marginTop: '1rem',
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          color: '#92400E',
        }}
      >
        <Clock size={18} style={{ flexShrink: 0 }} />
        <span>
          <strong>Pending Request:</strong> Your request is safely recorded in our
          system. Our Avadi clinic reception desk reviews and confirms pending requests
          prior to consultation.
        </span>
      </div>
    );
  };

  return (
    <>
      <PageHero
        title="Appointment Confirmation"
        subtitle="Save or print your appointment reference ID for clinic check-in."
        breadcrumbs={[
          { label: 'Book Appointment', to: '/book-appointment' },
          { label: referenceId || 'Confirmation' },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container booking-shell">
          {loading ? (
            <div className="booking-panel">
              <p>Loading your appointment confirmation...</p>
            </div>
          ) : error && !appointment ? (
            <div className="booking-panel">
              <div className="alert-banner alert-banner--error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <Link to="/book-appointment" className="btn btn--primary">
                Book a New Appointment
              </Link>
            </div>
          ) : appointment ? (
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
                    size={32}
                    style={{ color: 'var(--color-teal)', flexShrink: 0, marginTop: '2px' }}
                  />
                  <div>
                    <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy)' }}>
                      Your Appointment Request Has Been Received!
                    </h2>
                    <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.25rem' }}>
                      Please keep your Reference ID handy when arriving at {CLINIC_INFO.name}.
                    </p>
                  </div>
                </div>

                <span
                  className={`status-badge status-badge--${appointment.status.replace(/\s+/g, '')}`}
                >
                  {appointment.status === 'Pending'
                    ? 'Pending Request'
                    : appointment.status === 'Confirmed'
                    ? 'Confirmed Appointment'
                    : appointment.status}
                </span>
              </div>

              {renderStatusBanner(appointment)}

              {error && (
                <div className="alert-banner alert-banner--error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="summary-table" style={{ marginTop: '1.5rem' }}>
                <div>
                  <div className="summary-row__label">Appointment Reference ID</div>
                  <div
                    className="summary-row__value"
                    style={{ fontSize: 'var(--text-lg)', color: 'var(--color-teal-hover)' }}
                  >
                    {appointment.referenceId}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Patient Name</div>
                  <div className="summary-row__value">
                    {appointment.patientName}
                    {appointment.visitType ? ` (${appointment.visitType})` : ''}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Medical Service</div>
                  <div className="summary-row__value">
                    {appointment.serviceTitle || appointment.departmentName}
                  </div>
                </div>
                <div>
                  <div className="summary-row__label">Doctor Name</div>
                  <div className="summary-row__value">{appointment.doctorName}</div>
                </div>
                <div>
                  <div className="summary-row__label">Appointment Date</div>
                  <div className="summary-row__value">{appointment.appointmentDate}</div>
                </div>
                <div>
                  <div className="summary-row__label">Appointment Time</div>
                  <div className="summary-row__value">
                    {appointment.appointmentTimeLabel} ({appointment.sessionType} Session)
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="summary-row__label">Clinic Address</div>
                  <div
                    className="summary-row__value"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
                  >
                    <MapPin size={15} style={{ color: 'var(--color-teal)' }} />
                    <span>
                      {CLINIC_INFO.name}, {CLINIC_INFO.fullAddress}
                    </span>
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
                    onClick={handleDownload}
                  >
                    <Download size={15} />
                    <span>Download Slip</span>
                  </button>
                  {['Pending', 'Confirmed'].includes(appointment.status) && (
                    <button
                      type="button"
                      className="btn btn--outline"
                      style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                      disabled={cancelling}
                      onClick={handleCancelRequest}
                    >
                      <XCircle size={15} />
                      <span>{cancelling ? 'Cancelling...' : 'Cancel Appointment'}</span>
                    </button>
                  )}
                </div>

                <Link to="/contact" className="btn btn--primary">
                  <PhoneCall size={15} />
                  <span>Contact Clinic</span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
