import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusBadge } from '@/shared/components/StatusBadge';

describe('StatusBadge component', () => {
  it('renders PENDING status correctly', () => {
    render(<StatusBadge status="PENDING" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('renders IN_PROGRESS status correctly', () => {
    render(<StatusBadge status="IN_PROGRESS" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('renders COMPLETED status correctly', () => {
    render(<StatusBadge status="COMPLETED" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('applies sizes correctly', () => {
    const { rerender } = render(<StatusBadge status="PENDING" size="sm" />);
    expect(screen.getByText('Pending')).toHaveClass('text-[10px]', 'px-1.5', 'py-0.5');

    rerender(<StatusBadge status="PENDING" size="md" />);
    expect(screen.getByText('Pending')).toHaveClass('text-xs', 'px-2', 'py-1');
  });
});
