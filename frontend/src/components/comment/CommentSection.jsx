import { useState, useEffect, useCallback } from 'react';
import blogService from '../../services/blogService';
import { extractError } from '../../utils/helpers';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import Spinner from '../common/Spinner';
import Pagination from '../common/Pagination';
import Alert from '../common/Alert';

export default function CommentSection({ blogId }) {
  const [comments, setPagComments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError]           = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const fetchComments = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await blogService.getComments(blogId, { page: p, limit: 10 });
      setPagComments(data.data.comments);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [blogId]);

  useEffect(() => { fetchComments(page); }, [fetchComments, page]);

  const handleAddComment = async (payload, reset) => {
    setSubmitLoading(true);
    setSubmitError(null);
    try {
      const { data } = await blogService.addComment(blogId, payload);
      setPagComments((c) => [data.data.comment, ...c]);
      setPagination((p) => p ? { ...p, total: p.total + 1 } : p);
      reset?.();
    } catch (err) {
      setSubmitError(extractError(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdated = (updated) =>
    setPagComments((c) => c.map((cm) => cm._id === updated._id ? updated : cm));

  const handleDeleted = (id) => {
    setPagComments((c) => c.filter((cm) => cm._id !== id));
    setPagination((p) => p ? { ...p, total: Math.max(0, p.total - 1) } : p);
  };

  return (
    <section className="mt-12 pt-8 border-t border-gray-100">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        Comments {pagination ? `(${pagination.total})` : ''}
      </h3>

      <CommentForm onSubmit={handleAddComment} loading={submitLoading} error={submitError} />

      <div className="mt-8">
        {error && <Alert type="error" message={error} className="mb-4" />}
        {loading ? (
          <Spinner className="py-10" />
        ) : comments.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">
            No comments yet — be the first to share your thoughts!
          </p>
        ) : (
          <>
            {comments.map((c) => (
              <CommentItem key={c._id} comment={c} onUpdated={handleUpdated} onDeleted={handleDeleted} />
            ))}
            <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
          </>
        )}
      </div>
    </section>
  );
}
