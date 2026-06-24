import { Link } from 'react-router-dom';
import { formatDateShort, truncate } from '../../utils/helpers';
import Avatar from '../common/Avatar';

export default function BlogCard({ blog }) {
  const {
    title, excerpt, content, slug, author,
    category, tags, publishedAt, createdAt,
    views, commentsCount, status,
  } = blog;

  const displayDate = publishedAt || createdAt;

  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col group">
      {blog.coverImage && (
        <div className="overflow-hidden h-44 shrink-0">
          <img
            src={blog.coverImage}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      )}

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">
            {category || 'General'}
          </span>
          {status === 'draft' && (
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-yellow-50 text-yellow-600 rounded-full">
              Draft
            </span>
          )}
        </div>

        <Link to={`/blogs/${slug}`}>
          <h2 className="text-base font-bold text-gray-900 leading-snug mb-2 hover:text-indigo-600 transition-colors line-clamp-2">
            {title}
          </h2>
        </Link>

        <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2 flex-1">
          {excerpt || truncate(content, 140)}
        </p>

        {tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                #{tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-400 rounded-full">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar user={author} size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate">
                {author?.fullName || author?.username || 'Unknown'}
              </p>
              <p className="text-xs text-gray-400">{formatDateShort(displayDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400 shrink-0">
            <span title="Views">👁 {views ?? 0}</span>
            <span title="Comments">💬 {commentsCount ?? 0}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
