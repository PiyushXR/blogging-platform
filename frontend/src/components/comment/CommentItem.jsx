import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import commentService from '../../services/commentService';
import { formatDate, extractError } from '../../utils/helpers';
import Avatar from '../common/Avatar';
import Alert from '../common/Alert';

export default function CommentItem({ comment, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const [editing, setEditing]       = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState(null);

  const userId    = user?._id || user?.id;
  const authorId  = comment.author?._id || comment.author?.id;
  const isOwner   = userId && authorId && userId === authorId;
  const isAdmin   = user?.role === 'admin';

  if (comment.isDeleted) {
    return <div className="py-3 text-sm text-gray-400 italic border-b border-gray-50">[Comment deleted]</div>;
  }

  const handleSave = async () => {
    if (!editContent.trim()) return;
    if (editContent.trim() === comment.content) { setEditing(false); return; }
    setSaving(true);
    setError(null);
    try {
      const { data } = await commentService.edit(comment._id, { content: editContent.trim() });
      onUpdated(data.data.comment);
      setEditing(false);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentService.remove(comment._id);
      onDeleted(comment._id);
    } catch (err) {
      setError(extractError(err));
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setEditContent(comment.content);
    setError(null);
  };

  return (
    <div className="py-4 border-b border-gray-100 last:border-0">
      <div className="flex items-start gap-3">
        <Avatar user={comment.author} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-semibold text-gray-800">
              {comment.author?.fullName || comment.author?.username || 'Unknown'}
            </span>
            {comment.isEdited && <span className="text-xs text-gray-400">(edited)</span>}
            <span className="text-xs text-gray-400 ml-auto">{formatDate(comment.createdAt)}</span>
          </div>

          {editing ? (
            <div className="space-y-2">
              {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={3}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
              <div className="flex gap-2">
                <button onClick={handleSave} disabled={saving || !editContent.trim()}
                  className="text-xs font-medium px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors">
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button onClick={cancelEdit}
                  className="text-xs font-medium px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
              {error && <Alert type="error" message={error} className="mt-2" onClose={() => setError(null)} />}
              {(isOwner || isAdmin) && (
                <div className="flex gap-3 mt-1.5">
                  {isOwner && (
                    <button onClick={() => setEditing(true)} className="text-xs text-indigo-600 hover:underline">Edit</button>
                  )}
                  <button onClick={handleDelete} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
