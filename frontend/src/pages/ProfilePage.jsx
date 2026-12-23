import { Link } from 'react-router-dom';
import { Bookmark, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatDate } from '../utils/format.js';

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, logout } = useAuth();
  return (
    <div className="wrap max-w-xl py-12">
      <div className="flex items-center gap-4">
        <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-ink text-2xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
        <h1 className="min-w-0 text-3xl font-extrabold tracking-tight break-words">{user.name}</h1>
      </div>
      <dl className="mt-8 divide-y divide-rule border-y border-rule">
        <div className="flex flex-wrap justify-between gap-2 py-4"><dt className="text-slate">Email</dt><dd className="font-semibold break-all">{user.email}</dd></div>
        <div className="flex flex-wrap justify-between gap-2 py-4"><dt className="text-slate">Member since</dt><dd className="font-semibold">{formatDate(user.createdAt)}</dd></div>
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/bookmarks" className="btn-primary"><Bookmark size={18} aria-hidden />View bookmarks</Link>
        <button type="button" onClick={logout} className="btn-ghost"><LogOut size={18} aria-hidden />Log out</button>
      </div>
    </div>
  );
}
