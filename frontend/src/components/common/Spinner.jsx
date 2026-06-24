export default function Spinner({ size = 'md', className = '' }) {
  const s = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-4', lg: 'w-12 h-12 border-4' };
  return (
    <div className={`flex justify-center items-center ${className}`} role="status" aria-label="Loading">
      <div className={`${s[size]} border-indigo-200 border-t-indigo-600 rounded-full animate-spin`} />
    </div>
  );
}
