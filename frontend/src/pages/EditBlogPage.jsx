import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import blogService from '../services/blogService';
import BlogForm from '../components/blog/BlogForm';
import Spinner from '../components/common/Spinner';
import Alert from '../components/common/Alert';
import { extractError } from '../utils/helpers';

export default function EditBlogPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState(null);

  useEffect(() => {
    blogService.getOne(id)
      .then(({ data }) => setBlog(data.data.blog))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError(null);
    try {
      const { data } = await blogService.update(blog._id, payload);
      navigate(`/blogs/${data.data.blog.slug}`);
    } catch (err) {
      setError(extractError(err));
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-[70vh] flex items-center justify-center"><Spinner size="lg" /></div>;

  if (!blog && error) return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Alert type="error" message={error} />
      <Link to="/" className="mt-4 inline-block text-indigo-600 text-sm hover:underline">← Back to Home</Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <Link to={`/blogs/${blog?.slug}`} className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
          ← Back to post
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900 mt-2">Edit Post</h1>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <BlogForm initialData={blog} onSubmit={handleSubmit} submitLabel="Save Changes" loading={saving} error={error} />
      </div>
    </div>
  );
}
