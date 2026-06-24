import { getInitials } from '../../utils/helpers';

const COLORS = [
  'bg-indigo-600','bg-purple-600','bg-pink-600','bg-rose-600',
  'bg-orange-500','bg-amber-500','bg-emerald-600','bg-teal-600',
];

function colorFor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Avatar({ user, size = 'md' }) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' };
  const name = user?.fullName || user?.username || '';

  if (user?.avatar) {
    return <img src={user.avatar} alt={name} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white`} />;
  }
  return (
    <div className={`${sizes[size]} ${colorFor(name)} rounded-full text-white flex items-center justify-center font-semibold ring-2 ring-white shrink-0`}>
      {getInitials(name)}
    </div>
  );
}
