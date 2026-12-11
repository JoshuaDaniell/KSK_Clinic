import { useState } from 'react';
import {
  Edit3,
  Plus,
  Save,
  Stethoscope,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type MedicalServiceItem } from '../../data/services';
import { type ApiDepartment, api } from '../../lib/api';

interface AdminServiceManagerProps {
  token: string;
  services: MedicalServiceItem[];
  departments: ApiDepartment[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
}

export function AdminServiceManager({
  token,
  services,
  departments,
  onRefresh,
  onError,
}: AdminServiceManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [overview, setOverview] = useState('');
  const [whatItInvolvesText, setWhatItInvolvesText] = useState('');
  const [whenToSeekText, setWhenToSeekText] = useState('');
  const [facilitiesNote, setFacilitiesNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [linkedDepartmentId, setLinkedDepartmentId] = useState<string>(() =>
    departments[0] ? String(departments[0].id) : ''
  );
  const [displayOrder, setDisplayOrder] = useState('0');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setSubtitle('');
    setShortDescription('');
    setOverview('');
    setWhatItInvolvesText('');
    setWhenToSeekText('');
    setFacilitiesNote('');
    setImageUrl('');
    setImageAlt('');
    setLinkedDepartmentId(departments[0] ? String(departments[0].id) : '');
    setDisplayOrder(String(services.length + 1));
    setIsFeatured(false);
    setIsPublished(true);
  };

  const startEdit = (svc: MedicalServiceItem) => {
    setEditingId(svc.id);
    setTitle(svc.title);
    setSlug(svc.slug);
    setSubtitle(svc.subtitle ?? '');
    setShortDescription(svc.shortDescription);
    setOverview(svc.overview);
    setWhatItInvolvesText(svc.whatItInvolves.join('\n'));
    setWhenToSeekText(svc.whenToSeekCare.join('\n'));
    setFacilitiesNote(svc.facilitiesNote ?? '');
    setImageUrl(svc.imageUrl ?? '');
    setImageAlt(svc.imageAlt ?? '');
    setLinkedDepartmentId(
      svc.linkedDepartmentId ? String(svc.linkedDepartmentId) : ''
    );
    setDisplayOrder(String(svc.displayOrder ?? 0));
    setIsFeatured(svc.isFeatured);
    setIsPublished(svc.isPublished ?? true);
    onError('');
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.adminUploadServiceImage(token, file);
      setImageUrl(res.imageUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Service image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError('');

    const splitLines = (raw: string) =>
      raw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        subtitle: subtitle.trim() || null,
        shortDescription: shortDescription.trim(),
        overview: overview.trim(),
        whatItInvolves: splitLines(whatItInvolvesText),
        whenToSeekCare: splitLines(whenToSeekText),
        facilitiesNote: facilitiesNote.trim() || null,
        imageUrl: imageUrl.trim() || null,
        imageAlt: imageAlt.trim() || null,
        linkedDepartmentId: linkedDepartmentId ? Number(linkedDepartmentId) : null,
        displayOrder: Number(displayOrder) || 0,
        isFeatured,
        isPublished,
      };

      if (editingId) {
        await api.adminUpdateService(token, editingId, payload);
      } else {
        await api.adminCreateService(token, payload);
      }

      resetForm();
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save medical service.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (svc: MedicalServiceItem) => {
    try {
      await api.adminUpdateService(token, svc.id, {
        isPublished: !(svc.isPublished ?? true),
      });
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update service status.');
    }
  };

  const handleDelete = async (svc: MedicalServiceItem) => {
    if (!window.confirm(`Delete "${svc.title}" from medical services?`)) return;
    try {
      await api.adminDeleteService(token, svc.id);
      if (editingId === svc.id) resetForm();
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete service.');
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
            <Stethoscope size={18} style={{ color: 'var(--color-teal)' }} />
            <h3 style={{ fontSize: 'var(--text-lg)', margin: 0 }}>
              {editingId ? `Edit Medical Service (#${editingId})` : 'Add Medical Service'}
            </h3>
          </div>
          {editingId && (
            <button type="button" className="mini-btn" onClick={resetForm}>
              <X size={13} />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label">Service Title *</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., FRACTURE CARE"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">URL Slug (Optional auto-generated)</label>
            <input
              type="text"
              className="form-input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g., fracture-care"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Subtitle / Tag (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g., PRP & Steroid Treatment"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Display Order</label>
            <input
              type="number"
              min={0}
              className="form-input"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Linked Booking Category</label>
            <select
              className="form-select"
              value={linkedDepartmentId}
              onChange={(e) => setLinkedDepartmentId(e.target.value)}
            >
              <option value="">General Clinic Scheduling</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Image Alt Description</label>
            <input
              type="text"
              className="form-input"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Accessible image description"
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Service Image</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <label className="btn btn--secondary" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Service Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={handleUploadImage}
                  disabled={uploadingImage}
                />
              </label>

              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/services/fracture-care.jpg"
              />
            </div>
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Short Card Description *</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Detailed Overview *</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">What This Service Involves (One per line)</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={whatItInvolvesText}
              onChange={(e) => setWhatItInvolvesText(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">When to Seek Evaluation (One per line)</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={whenToSeekText}
              onChange={(e) => setWhenToSeekText(e.target.value)}
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Available Facilities Note (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={facilitiesNote}
              onChange={(e) => setFacilitiesNote(e.target.value)}
            />
          </div>

          <div
            className="form-field form-field--full"
            style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}
          >
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                Feature on Homepage
              </span>
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                Published on Medical Services page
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
                  ? 'Update Medical Service'
                  : 'Create Medical Service'}
              </span>
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Medical Service</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem' }}>
                  No medical services found in database yet.
                </td>
              </tr>
            ) : (
              services.map((svc) => (
                <tr key={svc.id}>
                  <td>{svc.displayOrder}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {svc.imageUrl && (
                        <img
                          src={svc.imageUrl}
                          alt={svc.title}
                          style={{
                            width: '48px',
                            height: '36px',
                            borderRadius: '4px',
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div>
                        <strong>{svc.title}</strong>
                        {svc.subtitle && (
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                            {svc.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{svc.isFeatured ? 'Featured' : '—'}</td>
                  <td>{svc.isPublished ?? true ? 'Published' : 'Unpublished'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => startEdit(svc)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => handleTogglePublish(svc)}
                      >
                        {svc.isPublished ?? true ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="mini-btn mini-btn--danger"
                        onClick={() => handleDelete(svc)}
                      >
                        <Trash2 size={12} /> Delete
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
