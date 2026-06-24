import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBlogs } from '../hooks/useBlogs';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/blog/BlogCard';
import Pagination from '../components/common/Pagination';
import SearchBar from '../components/common/SearchBar';
import Spinner from '../components/common/Spinner';
import Alert from '../components/common/Alert';

const CATEGORIES = ['All','Technology','Science','Health','Business','Travel','Lifestyle','Education','Entertainment','General','Other'];

export default function HomePage() {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('All');
  const { blogs, pagination, loading, error, params, refetch } = useBlogs({ page: 1, limit: 9, status: 'published' });

  const handleSearch = (q) => refetch({ search: q || undefined, page: 1 });

  const handleCategory = (cat) => {
    setActiveCategory(cat);
    refetch({ category: cat === 'All' ? undefined : cat, page: 1 });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
          Ideas worth <span className="text-indigo-600">reading</span>
        </h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto mb-6">
          Discover stories, insights, and expertise from writers across every category.
        </p>
        {user && (
          <Link to="/create" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors">
            ✏️ Write a Post
          </Link>
        )}
      </div>

      {/* Search + Category filters */}
      <div className="flex flex-col gap-4 mb-8">
        <SearchBar onSearch={handleSearch} initialValue={params.search || ''} />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => handleCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert type="error" message={error} className="mb-6" />}

      {loading ? (
        <Spinner size="lg" className="py-24" />
      ) : blogs.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-gray-600 text-xl font-medium mb-1">No posts found</p>
          <p className="text-gray-400 text-sm">Try a different search term or category.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
          </div>
          <Pagination pagination={pagination} onPageChange={(p) => refetch({ page: p })} />
        </>
      )}
    </div>
  );
}
