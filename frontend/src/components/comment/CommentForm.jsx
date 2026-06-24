import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Alert from '../common/Alert';
import Avatar from '../common/Avatar';

export default function CommentForm({ onSubmit, loading = false, error = null }) {
  const { user } = useAuth();
  const [content, setContent]     = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) { setLocalError('Comment cannot be empty'); return; }
    if (content.length > 2000) { setLocalError('Comment cannot exceed 2000 characters'); return; }
    setLocalError('');
    onSubmit({ content: content.trim() }, () => setContent(''));
  };

  if (!user) {
    return (
      <div className="bg-gray-50 rounded-xl p-5 text-center border border-gray-100">
        <p className="text-sm text-gray-600">
          <Link to="/login" className="text-indigo-600 font-semibold hover:underline">Sign in</Link>
          {' '}to leave a comment.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {(error || localError) && (
        <Alert type="error" message={error || localError} onClose={() => setLocalError('')} />
      )}
      <div className="flex gap-3">
        <Avatar user={user} size="md" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => { setContent(e.target.value); setLocalError(''); }}
            rows={3}
            placeholder="Share your thoughts…"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none transition-colors hover:border-gray-300"
          />
          <div className="flex justify-between items-center mt-2">
            <span className={`text-xs ${content.length > 2000 ? 'text-red-500' : 'text-gray-400'}`}>
              {content.length}/2000
            </span>
            <button type="submit" disabled={loading || !content.trim()}
              className="text-sm font-medium px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors">
              {loading ? 'Posting…' : 'Post Comment'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
