import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';

export default function NotFound() {
  return (
    <div className="page">
      <div className="card">
        <EmptyState icon={Compass} title="Page not found" text="The link may be wrong or the page may have moved." action={<Link to="/" className="btn btn-primary">Go to dashboard</Link>} />
      </div>
    </div>
  );
}
