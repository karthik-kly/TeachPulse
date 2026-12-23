import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States.jsx';

export default function NotFoundPage() {
  return (
    <div className="wrap py-10">
      <EmptyState title="Page not found">
        <p>This address does not match any page on TechPulse.</p>
        <Link to="/" className="btn-primary">Go to the home page</Link>
      </EmptyState>
    </div>
  );
}
