import { useState } from 'react';
import {
  BadgeCheck,
  Edit3,
  Plus,
  Save,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { type ApiDepartment, type ApiDoctor, api } from '../../lib/api';

interface AdminDoctorManagerProps {
  token: string;
  departments: ApiDepartment[];
  doctors: ApiDoctor[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
}

export function AdminDoctorManager({
  token,
  departments,
  doctors,
  onRefresh,
  onError,
}: AdminDoctorManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [departmentId, setDepartmentId] = useState<string>(() =>
    departments[0] ? String(departments[0].id) : '8'
  );
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [speciality, setSpeciality] = useState('');
  const [fellowship, setFellowship] = useState('');
  const [tnmcRegNo, setTnmcRegNo] = useState('');
  const [consultationFee, setConsultationFee] = useState('');
  const [bio, setBio] = useState('');
  const [profileImageUrl, setProfileImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setDepartmentId(departments[0] ? String(departments[0].id) : '8');
    setFullName('');
    setDesignation('');
    setQualifications('');
    setSpeciality('');
    setFellowship('');
    setTnmcRegNo('');
    setConsultationFee('');
    setBio('');
    setProfileImageUrl('');
    setIsActive(true);
  };

  const startEdit = (doc: ApiDoctor) => {
    setEditingId(doc.id);
    setDepartmentId(String(doc.departmentId));
    setFullName(doc.fullName);
    setDesignation(doc.designation ?? '');
    setQualifications(doc.qualifications);
    setSpeciality(doc.speciality);
    setFellowship(doc.fellowship ?? '');
    setTnmcRegNo(doc.tnmcRegNo ?? '');
    setConsultationFee(
      doc.consultationFee !== null && doc.consultationFee !== undefined
        ? String(doc.consultationFee)
        : ''
    );
    setBio(doc.bio ?? '');
    setProfileImageUrl(doc.profileImageUrl ?? '');
    setIsActive(doc.isActive ?? true);
    onError('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.adminUploadDoctorImage(token, file);
      setProfileImageUrl(res.imageUrl);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Doctor portrait upload failed.'
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError('');
    try {
      const payload = {
        departmentId: Number(departmentId),
        fullName: fullName.trim(),
        designation: designation.trim() || null,
        qualifications: qualifications.trim(),
        speciality: speciality.trim(),
        fellowship: fellowship.trim() || null,
        tnmcRegNo: tnmcRegNo.trim() || null,
        bio: bio.trim() || undefined,
        profileImageUrl: profileImageUrl.trim() || null,
        consultationFee: consultationFee ? Number(consultationFee) : null,
        isActive,
      };

      if (editingId) {
        await api.adminUpdateDoctor(token, editingId, payload);
      } else {
        await api.adminCreateDoctor(token, payload);
      }

      resetForm();
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save doctor profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (doc: ApiDoctor) => {
    try {
      await api.adminUpdateDoctor(token, doc.id, { isActive: !doc.isActive });
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update publish state.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="booking-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserPlus size={18} style={{ color: 'var(--color-teal)' }} />
            <h3 style={{ fontSize: 'var(--text-lg)', margin: 0 }}>
              {editingId ? `Edit Doctor Profile (#${editingId})` : 'Add Verified Doctor Profile'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              className="mini-btn"
              onClick={resetForm}
            >
              <X size={13} />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label">Doctor Full Name *</label>
            <input
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Dr. KSK Meeran Hussain"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Professional Designation</label>
            <input
              type="text"
              className="form-input"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g., Consultant Orthopaedic Surgeon"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Qualifications *</label>
            <input
              type="text"
              className="form-input"
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
              placeholder="e.g., MBBS, DNB (Orthopaedics), FIJR"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Specialisation *</label>
            <input
              type="text"
              className="form-input"
              value={speciality}
              onChange={(e) => setSpeciality(e.target.value)}
              placeholder="e.g., Orthopaedic & Joint Replacement Care"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Fellowship Information (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={fellowship}
              onChange={(e) => setFellowship(e.target.value)}
              placeholder="e.g., Fellowship in Joint Replacements (DePuy Synthes)"
            />
          </div>

          <div className="form-field">
            <label className="form-label">TNMC Registration Number</label>
            <input
              type="text"
              className="form-input"
              value={tnmcRegNo}
              onChange={(e) => setTnmcRegNo(e.target.value)}
              placeholder="e.g., 118493"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Primary Scheduling Category *</label>
            <select
              className="form-select"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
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
            <label className="form-label">Consultation Fee (₹ Optional)</label>
            <input
              type="number"
              min={0}
              className="form-input"
              value={consultationFee}
              onChange={(e) => setConsultationFee(e.target.value)}
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Portrait Photograph</label>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <label className="btn btn--secondary" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Portrait Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
              </label>

              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                value={profileImageUrl}
                onChange={(e) => setProfileImageUrl(e.target.value)}
                placeholder="/images/clinic/... or leave blank if not provided"
              />

              {profileImageUrl && (
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => setProfileImageUrl('')}
                >
                  Clear Photo
                </button>
              )}
            </div>
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Clinical Scope Summary (Optional)</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Factual description of clinical focus without unverified claims..."
            />
          </div>

          <div className="form-field form-field--full">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                Publish profile on public website & appointment booking
              </span>
            </label>
          </div>

          <div className="form-field form-field--full">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving}
              style={{ width: 'fit-content' }}
            >
              {editingId ? <Save size={15} /> : <Plus size={15} />}
              <span>
                {saving
                  ? 'Saving...'
                  : editingId
                  ? 'Update Doctor Profile'
                  : 'Create Doctor Profile'}
              </span>
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Qualifications & Fellowship</th>
              <th>TNMC Reg.</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem' }}>
                  No verified doctor profiles added yet.
                </td>
              </tr>
            ) : (
              doctors.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {doc.profileImageUrl && (
                        <img
                          src={doc.profileImageUrl}
                          alt={doc.fullName}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div>
                        <strong>{doc.fullName}</strong>
                        {doc.designation && (
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                            {doc.designation}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>{doc.qualifications}</div>
                    {doc.fellowship && (
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-teal-hover)' }}>
                        {doc.fellowship}
                      </div>
                    )}
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                      {doc.speciality}
                    </div>
                  </td>
                  <td>
                    {doc.tnmcRegNo ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
                        <BadgeCheck size={14} style={{ color: 'var(--color-teal)' }} />
                        {doc.tnmcRegNo}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{doc.isActive ? 'Published' : 'Unpublished'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => startEdit(doc)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => handleToggleActive(doc)}
                      >
                        {doc.isActive ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
