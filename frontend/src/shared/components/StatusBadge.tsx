import type { TaskStatus } from '@/types';
import { TASK_STATUS_LABELS } from '@/constants';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

const badgeClass: Record<TaskStatus, string> = {
  PENDING: 'badge-pending',
  IN_PROGRESS: 'badge-progress',
  COMPLETED: 'badge-done',
};



export function StatusBadge({ status, size = 'md' }: StatusBadgeProps): React.ReactElement {
  return (
    <span
      className={badgeClass[status]}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: '500',
        borderRadius: 'var(--radius-full)',
        whiteSpace: 'nowrap',
        fontSize: size === 'sm' ? '10px' : '0.75rem',
        padding: size === 'sm' ? '2px 6px' : '4px 8px',
      }}
    >
      {TASK_STATUS_LABELS[status] ?? status}
    </span>
  );
}
