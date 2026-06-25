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

const sizeClass = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2 py-1',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps): React.ReactElement {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full whitespace-nowrap ${badgeClass[status]} ${sizeClass[size]}`}
    >
      {TASK_STATUS_LABELS[status] ?? status}
    </span>
  );
}
