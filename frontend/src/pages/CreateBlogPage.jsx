import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import blogService from '../services/blogService';
import BlogForm from '../components/blog/BlogForm';
import { extractError } from '../utils/helpers';

export default function CreateBlogPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleSubmit = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await blogService.create(payload);
      navigate(`/blogs/${data.data.blog.slug}`);
    } catch (err) {
      setError(extractError(err));
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Create New Post</h1>
        <p className="text-gray-500 mt-1 text-sm">Share your ideas with the world.</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <BlogForm onSubmit={handleSubmit} submitLabel="Publish Post" loading={loading} error={error} />
      </div>
    </div>
  );
}
