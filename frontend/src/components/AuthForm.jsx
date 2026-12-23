import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateEmail, validateName, validatePassword } from '../utils/validation.js';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const auth = useAuth();
  const toast = useToast();
  const location = useLocation();
  const from = location.state?.from;
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  useDocumentTitle(isRegister ? 'Create account' : 'Log in');

  // Also covers the moment right after a successful submit.
  if (auth.status === 'authed') {
    return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/'} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    const found = {
      name: isRegister ? validateName(values.name) : '',
      email: validateEmail(values.email),
      password: isRegister ? validatePassword(values.password) : values.password ? '' : 'Enter your password.',
    };
    setErrors(found);
    setServerError('');
    const invalid = Object.keys(found).find((key) => found[key]);
    if (invalid) return event.target.elements[invalid].focus();
    setBusy(true);
    try {
      const user = await (isRegister ? auth.register(values) : auth.login(values));
      toast.success(isRegister ? `Account created. Welcome, ${user.name}.` : `Logged in as ${user.name}`);
    } catch (error) {
      setServerError(error.message);
      setBusy(false);
    }
  };

  const field = (name, label, props, hint) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={name}
          name={name}
          value={values[name]}
          onChange={(e) => setValues((v) => ({ ...v, [name]: e.target.value }))}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] || hint ? `${name}-note` : undefined}
          className={`field ${name === 'password' ? 'pr-12' : ''} ${errors[name] ? 'border-alert' : ''}`}
          {...props}
        />
        {name === 'password' && (
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-0 right-0 flex size-11 items-center justify-center text-slate">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {(errors[name] || hint) && <p id={`${name}-note`} className={`mt-1 text-sm ${errors[name] ? 'text-alert' : 'text-slate'}`}>{errors[name] || hint}</p>}
    </div>
  );

  return (
    <div className="wrap max-w-md py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">{isRegister ? 'Create your account' : 'Log in'}</h1>
      <p className="mt-2 font-serif text-slate">{isRegister ? 'Save stories and come back to them.' : 'Open your saved stories.'}</p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {serverError && <p role="alert" className="rounded-md border border-alert/30 bg-red-50 p-3 text-sm text-alert">{serverError}</p>}
        {isRegister && field('name', 'Name', { autoComplete: 'name' })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        {field('password', 'Password', { type: show ? 'text' : 'password', autoComplete: isRegister ? 'new-password' : 'current-password' }, isRegister ? 'At least 8 characters, with a letter and a number.' : '')}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
          {isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="mt-5 text-sm text-slate">
        {isRegister ? 'Already have an account? ' : 'New to TechPulse? '}
        <Link to={isRegister ? '/login' : '/register'} state={{ from }} className="font-semibold text-signal underline">
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
  );
}
