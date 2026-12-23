import { Link } from 'react-router-dom';
import { CATEGORIES } from '../utils/categories.js';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-ink bg-wash">
      <div className="wrap grid gap-8 py-10 md:grid-cols-2">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm font-serif text-slate">Technology headlines from many publishers. Every story belongs to its source and links back to the original.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-4">
            {CATEGORIES.map((c) => (
              <li key={c.slug}><Link to={`/category/${c.slug}`} className="inline-block py-1.5 text-sm text-slate hover:text-ink hover:underline">{c.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="wrap border-t border-rule py-4 text-sm text-slate">© {new Date().getFullYear()} TechPulse</p>
    </footer>
  );
}
