import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { Button } from './Button';

export function NotFoundPage(): React.ReactElement {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--color-surface-subtle)] text-center px-4">
      <h1 className="text-6xl font-bold text-[var(--color-text-primary)] mb-4">404</h1>
      <h2 className="text-xl font-medium text-[var(--color-text-secondary)] mb-8">
        Oops! The page you're looking for doesn't exist.
      </h2>
      <Link to={ROUTES.HOME}>
        <Button variant="primary">Return Home</Button>
      </Link>
    </div>
  );
}
