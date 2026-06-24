import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="text-7xl mb-4">🔍</div>
      <h1 className="text-5xl font-extrabold text-gray-900 mb-2">404</h1>
      <p className="text-xl text-gray-500 mb-8">Page not found</p>
      <Link to="/" className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors">
        Go Home
      </Link>
    </div>
  );
}
