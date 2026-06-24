import { useState, useEffect } from 'react';
import { useDebounce } from '../../hooks/useDebounce';

export default function SearchBar({ onSearch, initialValue = '', placeholder = 'Search blogs…' }) {
  const [value, setValue] = useState(initialValue);
  const debounced = useDebounce(value, 500);

  useEffect(() => {
    onSearch(debounced.trim());
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <div className="relative w-full max-w-md">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-sm">🔍</span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
        className="w-full pl-9 pr-8 py-2.5 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
      />
      {value && (
        <button
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
        >
          ✕
        </button>
      )}
    </div>
  );
}
