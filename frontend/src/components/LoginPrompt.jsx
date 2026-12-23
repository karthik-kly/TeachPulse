import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function LoginPrompt({ open, onClose }) {
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const link = (to, className, label) => (
    <Link to={to} state={{ from: location }} onClick={onClose} className={className}>{label}</Link>
  );

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="login-prompt-title" className="m-auto w-[min(92vw,24rem)] rounded-lg border border-rule p-6 text-ink shadow-xl backdrop:bg-ink/50">
      <h2 id="login-prompt-title" className="text-xl font-bold">Log in to save stories</h2>
      <p className="mt-2 font-serif text-slate">Bookmarks are kept in your account, so you can read them later on any device.</p>
      <div className="mt-5 grid gap-2">
        {link('/login', 'btn-primary', 'Log in')}
        {link('/register', 'btn-ghost', 'Create account')}
        <button type="button" onClick={onClose} className="btn text-slate hover:text-ink">Not now</button>
      </div>
    </dialog>
  );
}
