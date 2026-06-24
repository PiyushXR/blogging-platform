import { useState } from 'react';
import Alert from '../common/Alert';
import Spinner from '../common/Spinner';

const CATEGORIES = [
  'General','Technology','Science','Health','Business',
  'Travel','Lifestyle','Education','Entertainment','Other',
];

const initialForm = {
  title: '', content: '', excerpt: '',
  coverImage: '', category: 'General',
  tags: '', status: 'published',
};

function buildForm(data = {}) {
  return {
    title:      data.title      || '',
    content:    data.content    || '',
    excerpt:    data.excerpt    || '',
    coverImage: data.coverImage || '',
    category:   data.category   || 'General',
    tags:       Array.isArray(data.tags) ? data.tags.join(', ') : (data.tags || ''),
    status:     data.status     || 'published',
  };
}

export default function BlogForm({ initialData, onSubmit, submitLabel = 'Publish', loading = false, error = null }) {
  const [form, setForm]     = useState(() => buildForm(initialData));
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim())                          e.title   = 'Title is required';
    else if (form.title.trim().length < 5)           e.title   = 'Title must be at least 5 characters';
    else if (form.title.trim().length > 200)         e.title   = 'Title cannot exceed 200 characters';
    if (!form.content.trim())                        e.content = 'Content is required';
    else if (form.content.trim().length < 50)        e.content = 'Content must be at least 50 characters';
    if (form.excerpt && form.excerpt.length > 500)   e.excerpt = 'Excerpt cannot exceed 500 characters';
    if (form.coverImage && !/^https?:\/\/.+/.test(form.coverImage.trim())) {
      e.coverImage = 'Please enter a valid URL (must start with http:// or https://)';
    }
    const tagArr = form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    if (tagArr.length > 10) e.tags = 'Maximum 10 tags allowed';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const tags = form.tags
      ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    onSubmit({
      title:      form.title.trim(),
      content:    form.content,
      excerpt:    form.excerpt.trim() || undefined,
      coverImage: form.coverImage.trim() || undefined,
      category:   form.category,
      tags,
      status:     form.status,
    });
  };

  const fc = (field) =>
    `w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <Alert type="error" message={error} />}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input id="title" value={form.title} onChange={set('title')}
          placeholder="Give your post a compelling title…" className={fc('title')} />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      {/* Category + Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select id="category" value={form.category} onChange={set('category')} className={fc('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select id="status" value={form.status} onChange={set('status')} className={fc('status')}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Cover Image */}
      <div>
        <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
        <input id="coverImage" type="url" value={form.coverImage} onChange={set('coverImage')}
          placeholder="https://example.com/image.jpg" className={fc('coverImage')} />
        {errors.coverImage && <p className="text-red-500 text-xs mt-1">{errors.coverImage}</p>}
        {form.coverImage && !errors.coverImage && (
          <img src={form.coverImage} alt="Preview" className="mt-2 h-28 w-full object-cover rounded-lg border border-gray-200"
            onError={(e) => { e.target.style.display = 'none'; }} />
        )}
      </div>

      {/* Excerpt */}
      <div>
        <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-1">
          Excerpt <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea id="excerpt" value={form.excerpt} onChange={set('excerpt')} rows={2}
          placeholder="A short summary shown in blog listings (auto-generated if blank)…"
          className={`${fc('excerpt')} resize-none`} />
        <div className="flex justify-between mt-1">
          {errors.excerpt ? <p className="text-red-500 text-xs">{errors.excerpt}</p> : <span />}
          <span className={`text-xs ${form.excerpt.length > 500 ? 'text-red-500' : 'text-gray-400'}`}>
            {form.excerpt.length}/500
          </span>
        </div>
      </div>

      {/* Content */}
      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
          Content <span className="text-red-500">*</span>
        </label>
        <textarea id="content" value={form.content} onChange={set('content')} rows={16}
          placeholder="Write your blog post here… (minimum 50 characters)"
          className={`${fc('content')} resize-y font-mono text-xs leading-relaxed`} />
        <div className="flex justify-between mt-1">
          {errors.content ? <p className="text-red-500 text-xs">{errors.content}</p> : <span />}
          <span className={`text-xs ${form.content.length < 50 ? 'text-amber-500' : 'text-gray-400'}`}>
            {form.content.length} chars {form.content.length < 50 && `(need ${50 - form.content.length} more)`}
          </span>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
        <input id="tags" value={form.tags} onChange={set('tags')}
          placeholder="react, javascript, tutorial  (comma-separated, max 10)"
          className={fc('tags')} />
        {errors.tags && <p className="text-red-500 text-xs mt-1">{errors.tags}</p>}
      </div>

      {/* Submit */}
      <div className="pt-2 flex items-center gap-3">
        <button type="submit" disabled={loading}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors">
          {loading && <Spinner size="sm" />}
          {loading ? 'Saving…' : submitLabel}
        </button>
        {loading && <span className="text-sm text-gray-400">Please wait…</span>}
      </div>
    </form>
  );
}
