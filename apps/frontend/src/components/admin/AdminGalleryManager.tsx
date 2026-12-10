import { useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { GALLERY_CATEGORIES_LIST, type GalleryItem } from '../../data/gallery';
import { api } from '../../lib/api';

interface AdminGalleryManagerProps {
  token: string;
  images: GalleryItem[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
}

export function AdminGalleryManager({
  token,
  images,
  onRefresh,
  onError,
}: AdminGalleryManagerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES_LIST[0]);
  const [displayOrder, setDisplayOrder] = useState('0');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      onError('Please choose an image file (JPEG, PNG, or WebP) to upload.');
      return;
    }
    setUploading(true);
    try {
      await api.adminUploadGalleryImage(token, {
        file: selectedFile,
        title: title.trim(),
        caption: caption.trim() || undefined,
        altText: altText.trim() || title.trim(),
        category,
        displayOrder: Number(displayOrder) || 0,
        isPublished,
      });
      setSelectedFile(null);
      setTitle('');
      setCaption('');
      setAltText('');
      setDisplayOrder('0');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublish = async (img: GalleryItem) => {
    if (typeof img.id !== 'number') return;
    try {
      await api.adminUpdateGalleryImage(token, img.id, {
        isPublished: !img.isPublished,
      });
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update photo.');
    }
  };

  const handleOrderChange = async (img: GalleryItem, delta: number) => {
    if (typeof img.id !== 'number') return;
    try {
      await api.adminUpdateGalleryImage(token, img.id, {
        displayOrder: Math.max(0, img.displayOrder + delta),
      });
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to reorder photo.');
    }
  };

  const handleDelete = async (id: number | string) => {
    if (typeof id !== 'number') return;
    if (!window.confirm('Remove this photograph from the clinic gallery?')) return;
    try {
      await api.adminDeleteGalleryImage(token, id);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete photograph.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="booking-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <ImagePlus size={18} style={{ color: 'var(--color-teal)' }} />
          <h3 style={{ fontSize: 'var(--text-lg)' }}>Upload Clinic Photograph</h3>
        </div>

        <form onSubmit={handleUpload} className="form-grid">
          <div className="form-field">
            <label className="form-label">Photo Title *</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Physiotherapy Exercise Unit"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {GALLERY_CATEGORIES_LIST.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Image File (JPEG, PNG, WebP, max 5MB) *</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="form-input"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              required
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

          <div className="form-field form-field--full">
            <label className="form-label">Caption (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short descriptive caption shown beneath the photo..."
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Accessible Alt Text (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Description for screen readers and accessibility"
            />
          </div>

          <div className="form-field form-field--full">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: 'var(--text-sm)' }}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publish immediately in public Clinic Gallery</span>
            </label>
          </div>

          <div className="form-field form-field--full">
            <button type="submit" className="btn btn--primary" disabled={uploading} style={{ width: 'fit-content' }}>
              <Upload size={15} />
              <span>{uploading ? 'Uploading Photograph...' : 'Upload to Gallery'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Preview</th>
              <th>Title & Caption</th>
              <th>Category</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {images.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '1.5rem' }}>
                  No gallery photographs found.
                </td>
              </tr>
            ) : (
              images.map((img) => (
                <tr key={img.id}>
                  <td>
                    <img
                      src={img.imageUrl}
                      alt={img.altText}
                      style={{
                        width: '76px',
                        height: '52px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--color-border)',
                      }}
                    />
                  </td>
                  <td>
                    <strong>{img.title}</strong>
                    {img.caption && (
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                        {img.caption}
                      </div>
                    )}
                  </td>
                  <td>{img.category}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span>{img.displayOrder}</span>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => handleOrderChange(img, -1)}
                        aria-label="Move up"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => handleOrderChange(img, 1)}
                        aria-label="Move down"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        img.isPublished
                          ? 'status-badge--Confirmed'
                          : 'status-badge--Pending'
                      }`}
                    >
                      {img.isPublished ? 'Published' : 'Unpublished'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-action-group">
                      <button
                        type="button"
                        className="mini-btn mini-btn--teal"
                        onClick={() => handleTogglePublish(img)}
                      >
                        {img.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="mini-btn mini-btn--danger"
                        onClick={() => handleDelete(img.id)}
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
