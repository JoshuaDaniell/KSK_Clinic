import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Download,
  Eye,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { AdminBlogManager } from '../components/admin/AdminBlogManager';
import { AdminGalleryManager } from '../components/admin/AdminGalleryManager';
import type { BlogCategory, BlogPostDetail } from '../data/blogs';
import type { GalleryItem } from '../data/gallery';
import {
  type AdminDashboardSummary,
  type AdminScheduleRule,
  type AdminUser,
  type ApiDepartment,
  type ApiDoctor,
  type AppointmentRecord,
  type AppointmentStatus,
  api,
} from '../lib/api';

const TOKEN_STORAGE_KEY = 'ksk_admin_jwt';
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function AdminPage() {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? '');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'appointments' | 'doctors' | 'schedules' | 'blogs' | 'gallery'
  >('appointments');
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [departments, setDepartments] = useState<ApiDepartment[]>([]);
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [schedules, setSchedules] = useState<AdminScheduleRule[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostDetail[]>([]);
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryItem[]>([]);
  const [portalError, setPortalError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Detail Modal
  const [detailModal, setDetailModal] = useState<{
    appointment: AppointmentRecord;
    statusHistory: Array<{
      previousStatus: string | null;
      newStatus: string;
      remarks: string | null;
      changedAt: string;
    }>;
  } | null>(null);

  // Add Doctor Form
  const [newDocDeptId, setNewDocDeptId] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDocQual, setNewDocQual] = useState('');
  const [newDocSpec, setNewDocSpec] = useState('');
  const [newDocFee, setNewDocFee] = useState('');
  const [newDocBio, setNewDocBio] = useState('');

  // Add Availability Form
  const [schedDeptId, setSchedDeptId] = useState('');
  const [schedDoctorId, setSchedDoctorId] = useState('');
  const [schedDays, setSchedDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [schedSession, setSchedSession] = useState<'Morning' | 'Evening'>('Morning');
  const [schedStart, setSchedStart] = useState('09:30');
  const [schedEnd, setSchedEnd] = useState('12:30');
  const [schedDuration, setSchedDuration] = useState(15);

  const loadPortalData = useCallback(
    async (activeToken: string) => {
      try {
        setPortalError(null);
        const [
          meRes,
          dashRes,
          deptRes,
          docRes,
          apptRes,
          schedRes,
          blogCatRes,
          blogPostsRes,
          galleryRes,
        ] = await Promise.all([
          api.adminMe(activeToken),
          api.adminDashboard(activeToken),
          api.getDepartments(),
          api.adminGetDoctors(activeToken),
          api.adminGetAppointments(activeToken, {
            search: searchTerm || undefined,
            departmentId: filterDept || undefined,
            doctorId: filterDoctor || undefined,
            status: filterStatus || undefined,
            date: filterDate || undefined,
          }),
          api.adminGetAvailability(activeToken),
          api.getBlogCategories(),
          api.adminGetBlogPosts(activeToken),
          api.adminGetGalleryImages(activeToken),
        ]);

        setAdminUser(meRes.admin);
        setSummary(dashRes.summary);
        setDepartments(deptRes.departments);
        setDoctors(docRes.doctors);
        setAppointments(apptRes.appointments);
        setSchedules(schedRes.schedules);
        setBlogCategories(blogCatRes.categories);
        setBlogPosts(blogPostsRes.posts);
        setGalleryImages(galleryRes.images);

        if (!newDocDeptId && deptRes.departments.length > 0) {
          setNewDocDeptId(String(deptRes.departments[0].id));
        }
        if (!schedDeptId && deptRes.departments.length > 0) {
          setSchedDeptId(String(deptRes.departments[0].id));
        }
      } catch (err) {
        if (err instanceof Error && /Authentication|expired|Invalid/i.test(err.message)) {
          sessionStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken('');
          setAdminUser(null);
        } else {
          setPortalError(err instanceof Error ? err.message : 'Failed to load admin data.');
        }
      }
    },
    [searchTerm, filterDept, filterDoctor, filterStatus, filterDate, newDocDeptId, schedDeptId]
  );

  useEffect(() => {
    if (token) {
      loadPortalData(token);
    }
  }, [token, loadPortalData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await api.adminLogin(loginEmail.trim(), loginPassword);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setToken(res.token);
      setAdminUser(res.admin);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAdminUser(null);
  };

  const handleStatusChange = async (id: number, status: AppointmentStatus) => {
    try {
      setPortalError(null);
      await api.adminUpdateAppointmentStatus(token, id, { status });
      await loadPortalData(token);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleViewDetails = async (id: number) => {
    try {
      const res = await api.adminGetAppointmentDetails(token, id);
      setDetailModal(res);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Failed to load appointment details.');
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPortalError(null);
      await api.adminCreateDoctor(token, {
        departmentId: Number(newDocDeptId),
        fullName: newDocName.trim(),
        qualifications: newDocQual.trim(),
        speciality: newDocSpec.trim(),
        consultationFee: newDocFee ? Number(newDocFee) : null,
        bio: newDocBio.trim() || undefined,
      });
      setNewDocName('');
      setNewDocQual('');
      setNewDocSpec('');
      setNewDocFee('');
      setNewDocBio('');
      await loadPortalData(token);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Failed to create doctor.');
    }
  };

  const handleToggleDoctor = async (doc: ApiDoctor) => {
    try {
      await api.adminUpdateDoctor(token, doc.id, { isActive: !doc.isActive });
      await loadPortalData(token);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Failed to update doctor.');
    }
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (schedDays.length === 0) {
      setPortalError('Select at least one day of the week.');
      return;
    }
    try {
      setPortalError(null);
      await api.adminCreateAvailability(token, {
        departmentId: Number(schedDeptId),
        doctorId: schedDoctorId ? Number(schedDoctorId) : null,
        daysOfWeek: schedDays,
        sessionType: schedSession,
        startTime: schedStart,
        endTime: schedEnd,
        slotDurationMinutes: schedDuration,
      });
      await loadPortalData(token);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Failed to save schedule.');
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    try {
      await api.adminDeleteAvailability(token, id);
      await loadPortalData(token);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Failed to delete schedule.');
    }
  };

  const toggleDay = (day: number) => {
    setSchedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  return (
    <>
      <PageHero
        title="Clinic Administration Portal"
        subtitle="Manage outpatient appointments, doctor profiles, clinic availability schedules, and Excel reports."
        breadcrumbs={[{ label: 'Admin Portal' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          {!adminUser ? (
            <div className="booking-panel" style={{ maxWidth: '480px', margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <ShieldCheck size={22} style={{ color: 'var(--color-teal)' }} />
                <h2 style={{ fontSize: 'var(--text-xl)' }}>Authorised Admin Sign In</h2>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
                Sign in with your clinic administrator credentials to access
                patient bookings and doctor scheduling.
              </p>

              {loginError && (
                <div className="alert-banner alert-banner--error">
                  <AlertCircle size={18} />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1rem' }}>
                <div className="form-field">
                  <label htmlFor="admin-email" className="form-label">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@kskorthocare.local"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="admin-password" className="form-label">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    className="form-input"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn--primary" disabled={loggingIn}>
                  {loggingIn ? 'Signing in...' : 'Sign In to Portal'}
                </button>
              </form>
            </div>
          ) : (
            <div>
              {/* Top Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div>
                  <h2 style={{ fontSize: 'var(--text-xl)' }}>
                    Welcome, {adminUser.fullName}
                  </h2>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel-muted)' }}>
                    Signed in as {adminUser.email} ({adminUser.role})
                  </p>
                </div>

                <button type="button" className="btn btn--outline" onClick={handleLogout}>
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>

              {portalError && (
                <div className="alert-banner alert-banner--error">
                  <AlertCircle size={18} />
                  <span>{portalError}</span>
                </div>
              )}

              {/* KPI Cards */}
              {summary && (
                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card">
                    <p className="admin-kpi-card__label">Total Appointments</p>
                    <p className="admin-kpi-card__value">{summary.totalAppointments}</p>
                  </div>
                  <div className="admin-kpi-card admin-kpi-card--teal">
                    <p className="admin-kpi-card__label">Today’s Appointments</p>
                    <p className="admin-kpi-card__value">{summary.todaysAppointments}</p>
                  </div>
                  <div className="admin-kpi-card">
                    <p className="admin-kpi-card__label">Pending</p>
                    <p className="admin-kpi-card__value">{summary.pendingAppointments}</p>
                  </div>
                  <div className="admin-kpi-card admin-kpi-card--teal">
                    <p className="admin-kpi-card__label">Confirmed</p>
                    <p className="admin-kpi-card__value">{summary.confirmedAppointments}</p>
                  </div>
                  <div className="admin-kpi-card">
                    <p className="admin-kpi-card__label">Cancelled</p>
                    <p className="admin-kpi-card__value">{summary.cancelledAppointments}</p>
                  </div>
                </div>
              )}

              {/* Portal Tabs */}
              <div className="admin-tabs">
                <button
                  type="button"
                  className={`filter-pill${activeTab === 'appointments' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('appointments')}
                >
                  Appointments ({appointments.length})
                </button>
                <button
                  type="button"
                  className={`filter-pill${activeTab === 'doctors' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('doctors')}
                >
                  Doctors ({doctors.length})
                </button>
                <button
                  type="button"
                  className={`filter-pill${activeTab === 'schedules' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('schedules')}
                >
                  Availability Schedules ({schedules.length})
                </button>
                <button
                  type="button"
                  className={`filter-pill${activeTab === 'blogs' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('blogs')}
                >
                  Health Insights ({blogPosts.length})
                </button>
                <button
                  type="button"
                  className={`filter-pill${activeTab === 'gallery' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('gallery')}
                >
                  Photo Gallery ({galleryImages.length})
                </button>
              </div>

              {/* TAB 1: APPOINTMENTS */}
              {activeTab === 'appointments' && (
                <div>
                  <div className="admin-filter-row">
                    <div style={{ position: 'relative' }}>
                      <Search
                        size={15}
                        style={{
                          position: 'absolute',
                          left: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: 'var(--color-steel-muted)',
                        }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        style={{ paddingLeft: '2rem' }}
                        placeholder="Search patient, mobile, or ref ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    <select
                      className="form-select"
                      value={filterDept}
                      onChange={(e) => setFilterDept(e.target.value)}
                    >
                      <option value="">All Departments</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>

                    <select
                      className="form-select"
                      value={filterDoctor}
                      onChange={(e) => setFilterDoctor(e.target.value)}
                    >
                      <option value="">All Doctors</option>
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.fullName}
                        </option>
                      ))}
                    </select>

                    <select
                      className="form-select"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Rejected">Rejected</option>
                      <option value="No Show">No Show</option>
                    </select>

                    <input
                      type="date"
                      className="form-input"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                    />

                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() =>
                        api.adminExportExcel(token, {
                          search: searchTerm || undefined,
                          departmentId: filterDept || undefined,
                          doctorId: filterDoctor || undefined,
                          status: filterStatus || undefined,
                          date: filterDate || undefined,
                        })
                      }
                    >
                      <Download size={15} />
                      <span>Export Excel</span>
                    </button>
                  </div>

                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Patient</th>
                          <th>Department & Doctor</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                              No appointment records match the current filters.
                            </td>
                          </tr>
                        ) : (
                          appointments.map((appt) => (
                            <tr key={appt.id}>
                              <td>
                                <strong>{appt.referenceId}</strong>
                              </td>
                              <td>
                                <div>
                                  <strong>{appt.patientName}</strong>
                                </div>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                                  {appt.mobileNumber} • {appt.age}y / {appt.gender}
                                </div>
                              </td>
                              <td>
                                <div>{appt.departmentName}</div>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                                  {appt.doctorName}
                                </div>
                              </td>
                              <td>
                                <div>{appt.appointmentDate}</div>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                                  {appt.appointmentTimeLabel} ({appt.sessionType})
                                </div>
                              </td>
                              <td>
                                <span
                                  className={`status-badge status-badge--${appt.status.replace(/\s+/g, '')}`}
                                >
                                  {appt.status}
                                </span>
                              </td>
                              <td>
                                <div className="admin-action-group">
                                  <button
                                    type="button"
                                    className="mini-btn"
                                    onClick={() => handleViewDetails(appt.id)}
                                  >
                                    <Eye size={12} /> Details
                                  </button>
                                  {appt.status === 'Pending' && (
                                    <button
                                      type="button"
                                      className="mini-btn mini-btn--teal"
                                      onClick={() => handleStatusChange(appt.id, 'Confirmed')}
                                    >
                                      Confirm
                                    </button>
                                  )}
                                  {['Pending', 'Confirmed'].includes(appt.status) && (
                                    <button
                                      type="button"
                                      className="mini-btn"
                                      onClick={() => handleStatusChange(appt.id, 'Completed')}
                                    >
                                      Complete
                                    </button>
                                  )}
                                  {appt.status === 'Pending' && (
                                    <button
                                      type="button"
                                      className="mini-btn mini-btn--danger"
                                      onClick={() => handleStatusChange(appt.id, 'Rejected')}
                                    >
                                      Reject
                                    </button>
                                  )}
                                  {['Pending', 'Confirmed'].includes(appt.status) && (
                                    <button
                                      type="button"
                                      className="mini-btn mini-btn--danger"
                                      onClick={() => handleStatusChange(appt.id, 'Cancelled')}
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: DOCTORS */}
              {activeTab === 'doctors' && (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  <div className="booking-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <UserPlus size={18} style={{ color: 'var(--color-teal)' }} />
                      <h3 style={{ fontSize: 'var(--text-lg)' }}>Add Verified Clinic Doctor</h3>
                    </div>

                    <form onSubmit={handleAddDoctor} className="form-grid">
                      <div className="form-field">
                        <label className="form-label">Department *</label>
                        <select
                          className="form-select"
                          value={newDocDeptId}
                          onChange={(e) => setNewDocDeptId(e.target.value)}
                          required
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field">
                        <label className="form-label">Doctor Full Name *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newDocName}
                          onChange={(e) => setNewDocName(e.target.value)}
                          placeholder="e.g., Dr. ..."
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label">Qualifications *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newDocQual}
                          onChange={(e) => setNewDocQual(e.target.value)}
                          placeholder="e.g., MBBS, MS (Ortho)"
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label">Speciality *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newDocSpec}
                          onChange={(e) => setNewDocSpec(e.target.value)}
                          placeholder="e.g., Orthopaedic & Joint Care"
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label">Consultation Fee (₹ Optional)</label>
                        <input
                          type="number"
                          min={0}
                          className="form-input"
                          value={newDocFee}
                          onChange={(e) => setNewDocFee(e.target.value)}
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label">Short Clinical Bio (Optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newDocBio}
                          onChange={(e) => setNewDocBio(e.target.value)}
                        />
                      </div>
                      <div className="form-field form-field--full">
                        <button type="submit" className="btn btn--primary" style={{ width: 'fit-content' }}>
                          <Plus size={15} />
                          <span>Save Doctor Profile</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Doctor</th>
                          <th>Department</th>
                          <th>Qualifications & Speciality</th>
                          <th>Fee</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctors.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: 'center', padding: '1.5rem' }}>
                              No verified doctor profiles added yet.
                            </td>
                          </tr>
                        ) : (
                          doctors.map((doc) => (
                            <tr key={doc.id}>
                              <td>
                                <strong>{doc.fullName}</strong>
                              </td>
                              <td>{doc.departmentName}</td>
                              <td>
                                <div>{doc.qualifications}</div>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                                  {doc.speciality}
                                </div>
                              </td>
                              <td>{doc.consultationFee !== null ? `₹${doc.consultationFee}` : '—'}</td>
                              <td>{doc.isActive ? 'Active' : 'Inactive'}</td>
                              <td>
                                <button
                                  type="button"
                                  className="mini-btn"
                                  onClick={() => handleToggleDoctor(doc)}
                                >
                                  {doc.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: SCHEDULES */}
              {activeTab === 'schedules' && (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  <div className="booking-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <CalendarClock size={18} style={{ color: 'var(--color-teal)' }} />
                      <h3 style={{ fontSize: 'var(--text-lg)' }}>
                        Configure Morning & Evening Availability
                      </h3>
                    </div>

                    <form onSubmit={handleAddSchedule} className="form-grid">
                      <div className="form-field">
                        <label className="form-label">Department *</label>
                        <select
                          className="form-select"
                          value={schedDeptId}
                          onChange={(e) => {
                            setSchedDeptId(e.target.value);
                            setSchedDoctorId('');
                          }}
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label">Doctor (or Clinic General OPD)</label>
                        <select
                          className="form-select"
                          value={schedDoctorId}
                          onChange={(e) => setSchedDoctorId(e.target.value)}
                        >
                          <option value="">
                            Department General OPD (Clinic Assigns Doctor Later)
                          </option>
                          {doctors
                            .filter((d) => String(d.departmentId) === schedDeptId && d.isActive)
                            .map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.fullName}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label">Session *</label>
                        <select
                          className="form-select"
                          value={schedSession}
                          onChange={(e) =>
                            setSchedSession(e.target.value as 'Morning' | 'Evening')
                          }
                        >
                          <option value="Morning">Morning</option>
                          <option value="Evening">Evening</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label">Slot Duration (Minutes)</label>
                        <select
                          className="form-select"
                          value={schedDuration}
                          onChange={(e) => setSchedDuration(Number(e.target.value))}
                        >
                          {[10, 15, 20, 30, 45, 60].map((m) => (
                            <option key={m} value={m}>
                              {m} minutes
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label">Start Time *</label>
                        <input
                          type="time"
                          className="form-input"
                          value={schedStart}
                          onChange={(e) => setSchedStart(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label className="form-label">End Time *</label>
                        <input
                          type="time"
                          className="form-input"
                          value={schedEnd}
                          onChange={(e) => setSchedEnd(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-field form-field--full">
                        <span className="form-label">Active Days *</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {DAY_NAMES.map((name, idx) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => toggleDay(idx)}
                              className={`filter-pill${schedDays.includes(idx) ? ' is-active' : ''}`}
                            >
                              {name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-field form-field--full">
                        <button type="submit" className="btn btn--primary" style={{ width: 'fit-content' }}>
                          <Plus size={15} />
                          <span>Save Schedule Rules</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Department</th>
                          <th>Doctor / Scope</th>
                          <th>Day</th>
                          <th>Session</th>
                          <th>Time Range</th>
                          <th>Slot</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedules.length === 0 ? (
                          <tr>
                            <td colSpan={7} style={{ textAlign: 'center', padding: '1.5rem' }}>
                              No availability schedules configured yet.
                            </td>
                          </tr>
                        ) : (
                          schedules.map((s) => (
                            <tr key={s.id}>
                              <td>{s.departmentName}</td>
                              <td>{s.doctorName}</td>
                              <td>{DAY_NAMES[s.dayOfWeek]}</td>
                              <td>{s.sessionType}</td>
                              <td>
                                {s.startTime} – {s.endTime}
                              </td>
                              <td>{s.slotDurationMinutes} min</td>
                              <td>
                                <button
                                  type="button"
                                  className="mini-btn mini-btn--danger"
                                  onClick={() => handleDeleteSchedule(s.id)}
                                >
                                  <Trash2 size={12} /> Remove
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {/* TAB 4: BLOG MANAGEMENT */}
              {activeTab === 'blogs' && (
                <AdminBlogManager
                  token={token}
                  posts={blogPosts}
                  categories={blogCategories}
                  onRefresh={() => loadPortalData(token)}
                  onError={(msg) => setPortalError(msg)}
                />
              )}

              {/* TAB 5: GALLERY MANAGEMENT */}
              {activeTab === 'gallery' && (
                <AdminGalleryManager
                  token={token}
                  images={galleryImages}
                  onRefresh={() => loadPortalData(token)}
                  onError={(msg) => setPortalError(msg)}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {detailModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 260,
            backgroundColor: 'rgba(10, 37, 64, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--color-white)',
              borderRadius: 'var(--radius-md)',
              maxWidth: '640px',
              width: '100%',
              padding: '1.5rem',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '0.875rem',
                marginBottom: '1rem',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <h3 style={{ fontSize: 'var(--text-lg)' }}>
                Appointment {detailModal.appointment.referenceId}
              </h3>
              <button
                type="button"
                className="mini-btn"
                onClick={() => setDetailModal(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="summary-table" style={{ marginBottom: '1.25rem' }}>
              <div>
                <div className="summary-row__label">Patient</div>
                <div className="summary-row__value">
                  {detailModal.appointment.patientName} ({detailModal.appointment.age}y,{' '}
                  {detailModal.appointment.gender})
                </div>
              </div>
              <div>
                <div className="summary-row__label">Mobile / Email</div>
                <div className="summary-row__value">
                  {detailModal.appointment.mobileNumber}
                  {detailModal.appointment.email ? ` • ${detailModal.appointment.email}` : ''}
                </div>
              </div>
              <div>
                <div className="summary-row__label">Department</div>
                <div className="summary-row__value">{detailModal.appointment.departmentName}</div>
              </div>
              <div>
                <div className="summary-row__label">Doctor</div>
                <div className="summary-row__value">{detailModal.appointment.doctorName}</div>
              </div>
              <div>
                <div className="summary-row__label">Schedule</div>
                <div className="summary-row__value">
                  {detailModal.appointment.appointmentDate} at{' '}
                  {detailModal.appointment.appointmentTimeLabel}
                </div>
              </div>
              <div>
                <div className="summary-row__label">Status</div>
                <div className="summary-row__value">{detailModal.appointment.status}</div>
              </div>
              {detailModal.appointment.reasonForVisit && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="summary-row__label">Reason for Visit</div>
                  <div className="summary-row__value">
                    {detailModal.appointment.reasonForVisit}
                  </div>
                </div>
              )}
            </div>

            <h4 style={{ fontSize: 'var(--text-sm)', marginBottom: '0.5rem' }}>
              Status Audit History
            </h4>
            <ul style={{ display: 'grid', gap: '0.45rem', fontSize: 'var(--text-xs)' }}>
              {detailModal.statusHistory.map((h, i) => (
                <li
                  key={i}
                  style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: 'var(--color-alabaster)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <strong>{h.newStatus}</strong>
                  {h.previousStatus ? ` (from ${h.previousStatus})` : ''} — {h.remarks}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
