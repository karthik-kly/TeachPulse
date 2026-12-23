import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bookmark, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIES } from '../utils/categories.js';
import Logo from './Logo.jsx';
import SearchBox from './SearchBox.jsx';

const sections = [{ to: '/', label: 'Latest' }, ...CATEGORIES.map((c) => ({ to: `/category/${c.slug}`, label: c.label }))];

function AccountLinks() {
  const { status, user, logout } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <span className="h-11 w-24 animate-pulse rounded-md bg-wash" aria-label="Checking your session" />;
  if (status === 'anon') {
    const from = ['/login', '/register'].includes(location.pathname) ? location.state?.from : location;
    return (
      <>
        <Link to="/login" state={{ from }} className="btn text-ink hover:bg-wash">Log in</Link>
        <Link to="/register" state={{ from }} className="btn-primary">Create account</Link>
      </>
    );
  }
  return (
    <>
      <Link to="/bookmarks" className="btn text-ink hover:bg-wash"><Bookmark size={18} aria-hidden />Bookmarks</Link>
      <Link to="/profile" className="btn max-w-48 text-ink hover:bg-wash">
        <User size={18} aria-hidden className="shrink-0" /><span className="truncate">{user?.name ?? 'Profile'}</span>
      </Link>
      <button type="button" onClick={logout} className="btn-ghost"><LogOut size={18} aria-hidden />Log out</button>
    </>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  const Icon = open ? X : Menu;

  return (
    <header className="border-b border-rule" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
        <Logo />
        <button type="button" className="btn-ghost ml-auto lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu">
          <Icon size={20} aria-hidden />Menu
        </button>
        <div className="order-last w-full lg:order-none lg:w-auto lg:max-w-md lg:flex-1"><SearchBox /></div>
        <div className="ml-auto hidden items-center gap-2 lg:flex"><AccountLinks /></div>
      </div>

      <nav aria-label="Sections" className="wrap hidden lg:block">
        <ul className="flex justify-between gap-2 border-t border-rule">
          {sections.map((s) => (
            <li key={s.to}>
              <NavLink to={s.to} end className={({ isActive }) => `-mb-px block border-b-3 py-3 text-sm font-semibold ${isActive ? 'border-signal text-signal' : 'border-transparent text-slate hover:text-ink'}`}>
                {s.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {open && (
        <div id="mobile-menu" className="wrap border-t border-rule pb-4 lg:hidden">
          <nav aria-label="Sections">
            <ul className="grid grid-cols-2 gap-x-4 py-2">
              {sections.map((s) => (
                <li key={s.to}>
                  <NavLink to={s.to} end className={({ isActive }) => `flex min-h-11 items-center text-sm font-semibold ${isActive ? 'text-signal' : 'text-ink'}`}>
                    {s.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-3"><AccountLinks /></div>
        </div>
      )}
    </header>
  );
}
