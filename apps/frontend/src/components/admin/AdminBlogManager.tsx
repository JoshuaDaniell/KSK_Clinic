import { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { BlogCategory, BlogPostDetail } from '../../data/blogs';
import { api } from '../../lib/api';

interface AdminBlogManagerProps {
  token: string;
  posts: BlogPostDetail[];
  categories: BlogCategory[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
}

export function AdminBlogManager({
  token,
  posts,
  categories,
  onRefresh,
  onError,
}: AdminBlogManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState(
    categories[0] ? String(categories[0].id) : '1'
  );
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategoryId(categories[0] ? String(categories[0].id) : '1');
    setExcerpt('');
    setContent('');
    setFeaturedImage('');
    setAuthorName('');
    setSeoTitle('');
    setSeoDescription('');
    setIsFeatured(false);
    setIsSample(false);
    setStatus('draft');
  };

  const startEdit = (post: BlogPostDetail) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategoryId(String(post.categoryId));
    setExcerpt(post.excerpt);
    setContent(post.content);
    setFeaturedImage(post.featuredImage ?? '');
    setAuthorName(post.authorName ?? '');
    setSeoTitle(post.seoTitle ?? '');
    setSeoDescription(post.seoDescription ?? '');
    setIsFeatured(post.isFeatured);
    setIsSample(post.isSample);
    setStatus(post.status ?? 'draft');
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.adminUploadBlogImage(token, file);
      setFeaturedImage(res.imageUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSavePost = async (targetStatus: 'draft' | 'published') => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      onError('Title, excerpt, and article content are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        categoryId: Number(categoryId),
        excerpt: excerpt.trim(),
        content: content.trim(),
        featuredImage: featuredImage.trim() || null,
        authorName: authorName.trim() || null,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        isFeatured,
        isSample,
        status: targetStatus,
      };

      if (editingId) {
        await api.adminUpdateBlogPost(token, editingId, payload);
      } else {
        await api.adminCreateBlogPost(token, payload);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (post: BlogPostDetail) => {
    try {
      const nextStatus = post.status === 'published' ? 'draft' : 'published';
      await api.adminUpdateBlogPost(token, post.id, { status: nextStatus });
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this article permanently?')) return;
    try {
      await api.adminDeleteBlogPost(token, id);
      if (editingId === id) resetForm();
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.adminCreateBlogCategory(token, newCategoryName.trim());
      setNewCategoryName('');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to create category.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Article Editor */}
      <div className="booking-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} style={{ color: 'var(--color-teal)' }} />
            <h3 style={{ fontSize: 'var(--text-lg)' }}>
              {editingId ? 'Edit Health Insights Article' : 'Create Health Insights Article'}
            </h3>
          </div>
          {editingId && (
            <button type="button" className="mini-btn" onClick={resetForm}>
              Cancel Editing
            </button>
          )}
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Article Title *</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Managing Shoulder Stiffness Safely"
            />
          </div>

          <div className="form-field">
            <label className="form-label">URL Slug (Optional auto-generated)</label>
            <input
              type="text"
              className="form-input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="managing-shoulder-stiffness-safely"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Verified Author / Attribution (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Leave blank if unattributed or editorial desk"
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Featured Image (Upload or Path)</label>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/api/media/blog/... or /images/clinic/..."
              />
              <label className="btn btn--outline" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">Short Excerpt *</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Concise 1-2 sentence summary shown on blog cards..."
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label">
              Article Body * (Use ## Heading and ### Subheading for Table of Contents)
            </label>
            <textarea
              rows={7}
              className="form-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="## Introduction&#10;Write clear, patient-friendly medical information..."
            />
          </div>

          <div className="form-field">
            <label className="form-label">SEO Title (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">SEO Meta Description (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>

          <div className="form-field form-field--full">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: 'var(--text-sm)' }}>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Featured Article</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: 'var(--text-sm)' }}>
                <input
                  type="checkbox"
                  checked={isSample}
                  onChange={(e) => setIsSample(e.target.checked)}
                />
                <span>Mark as Sample Article (Pending Clinician Sign-Off)</span>
              </label>
            </div>
          </div>

          <div className="form-field form-field--full">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye size={15} />
                <span>Preview Article</span>
              </button>
              <button
                type="button"
                className="btn btn--navy"
                disabled={saving}
                onClick={() => handleSavePost('draft')}
              >
                <span>{saving && status === 'draft' ? 'Saving...' : 'Save as Draft'}</span>
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={saving}
                onClick={() => handleSavePost('published')}
              >
                <CheckCircle2 size={15} />
                <span>{editingId ? 'Save & Publish' : 'Publish Article'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Manager */}
      <div className="booking-panel">
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.75rem' }}>
          Manage Blog Categories ({categories.length})
        </h3>
        <form
          onSubmit={handleAddCategory}
          style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.875rem' }}
        >
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: '300px' }}
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category name..."
          />
          <button type="submit" className="btn btn--outline">
            <Plus size={15} />
            <span>Add Category</span>
          </button>
        </form>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {categories.map((c) => (
            <span key={c.id} className="service-dept-chip">
              {c.name}
            </span>
          ))}
        </div>
      </div>

      {/* Posts Table */}
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Article</th>
              <th>Category</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem' }}>
                  No articles found.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-steel)' }}>
                      /blogs/{post.slug}
                    </div>
                  </td>
                  <td>{post.categoryName}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        post.status === 'published'
                          ? 'status-badge--Confirmed'
                          : 'status-badge--Pending'
                      }`}
                    >
                      {post.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td style={{ fontSize: 'var(--text-xs)' }}>
                    {post.readingTimeMinutes} min read
                  </td>
                  <td>
                    <div className="admin-action-group">
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => startEdit(post)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        className="mini-btn mini-btn--teal"
                        onClick={() => handleTogglePublish(post)}
                      >
                        {post.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="mini-btn mini-btn--danger"
                        onClick={() => handleDelete(post.id)}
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

      {/* Article Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 270,
            backgroundColor: 'rgba(10, 37, 64, 0.8)',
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
              maxWidth: '760px',
              width: '100%',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '1.75rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '0.75rem',
                marginBottom: '1rem',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <span className="blog-cat-badge">Article Preview</span>
              <button
                type="button"
                className="mini-btn"
                onClick={() => setPreviewOpen(false)}
              >
                <X size={15} /> Close
              </button>
            </div>
            {featuredImage && (
              <img
                src={featuredImage}
                alt={title || 'Preview'}
                style={{
                  width: '100%',
                  maxHeight: '280px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '1rem',
                }}
              />
            )}
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.5rem' }}>
              {title || 'Untitled Article'}
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
              {excerpt}
            </p>
            <div style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--text-sm)', lineHeight: 1.7 }}>
              {content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
