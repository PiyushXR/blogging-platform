import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import blogService from '../services/blogService';
import { useAuth } from '../context/AuthContext';
import { formatDate, extractError } from '../utils/helpers';
import CommentSection from '../components/comment/CommentSection';
import Spinner from '../components/common/Spinner';
import Alert from '../components/common/Alert';
import Avatar from '../components/common/Avatar';

export default function BlogDetailsPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [blog, setBlog]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    blogService.getOne(slug)
      .then(({ data }) => setBlog(data.data.blog))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [slug]);

  const isAuthor = user && blog && (user._id === blog.author?._id || user.id === blog.author?._id);
  const canEdit  = isAuthor || user?.role === 'admin';

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    setDeleting(true);
    try {
      await blogService.remove(blog._id);
      navigate('/', { replace: true });
    } catch (err) {
      setError(extractError(err));
      setDeleting(false);
    }
  };

  if (loading) return <div className="min-h-[70vh] flex items-center justify-center"><Spinner size="lg" /></div>;

  if (error) return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Alert type="error" message={error} />
      <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline text-sm">← Back to Home</Link>
    </div>
  );

  if (!blog) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors">
        ← All posts
      </Link>

      {blog.coverImage && (
        <img src={blog.coverImage} alt={blog.title}
          className="w-full h-64 sm:h-80 object-cover rounded-2xl mb-8 shadow-sm"
          onError={(e) => { e.target.style.display = 'none'; }} />
      )}

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">{blog.category || 'General'}</span>
        {blog.status === 'draft' && (
          <span className="text-xs font-semibold px-3 py-1 bg-yellow-50 text-yellow-600 rounded-full">Draft</span>
        )}
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight mb-6">{blog.title}</h1>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Avatar user={blog.author} size="lg" />
          <div>
            <p className="text-sm font-semibold text-gray-800">{blog.author?.fullName || blog.author?.username}</p>
            <p className="text-xs text-gray-400">{formatDate(blog.publishedAt || blog.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span>👁 {blog.views ?? 0}</span>
          <span>💬 {blog.commentsCount ?? 0}</span>
          {canEdit && (
            <div className="flex gap-2">
              <Link to={`/blogs/${blog._id}/edit`}
                className="text-xs font-medium px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                ✏️ Edit
              </Link>
              <button onClick={handleDelete} disabled={deleting}
                className="text-xs font-medium px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-60 transition-colors">
                {deleting ? '…' : '🗑 Delete'}
              </button>
            </div>
          )}
        </div>
      </div>

      {blog.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-8">
          {blog.tags.map((t) => (
            <span key={t} className="text-xs px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full">#{t}</span>
          ))}
        </div>
      )}

      <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed text-base whitespace-pre-wrap">
        {blog.content}
      </div>

      <CommentSection blogId={blog._id} />
    </div>
  );
}
