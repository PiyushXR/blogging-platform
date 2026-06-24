import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <Link to="/" className="font-bold text-indigo-600 text-base flex items-center gap-1">
            ✍️ BlogSpace
          </Link>
          <p>© {new Date().getFullYear()} BlogSpace. Built with React + Node.js</p>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <Link to="/register" className="hover:text-indigo-600 transition-colors">Sign up</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
