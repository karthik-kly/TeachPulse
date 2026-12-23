import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 text-2xl font-extrabold tracking-tight">
      <img src={logo} alt="" className="size-8" />
      TechPulse
    </Link>
  );
}
