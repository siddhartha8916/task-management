import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '@/features/tasks/api/taskApi';
import { QUERY_KEYS, STATUS_FILTER_OPTIONS } from '@/constants';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import type { Task, UpdateTaskPayload } from '@/types';
import { X } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit: Task | null;
}

export function TaskModal({ isOpen, onClose, taskToEdit }: TaskModalProps): React.ReactElement | null {
  const queryClient = useQueryClient();
  const isEditing = taskToEdit != null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Task['status']>('PENDING');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(taskToEdit?.title ?? '');
      setDescription(taskToEdit?.description ?? '');
      setStatus(taskToEdit?.status ?? 'PENDING');
      setError(null);
    }
  }, [isOpen, taskToEdit]);

  const createMutation = useMutation({
    mutationFn: taskApi.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_STATS });
      onClose();
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message ?? 'Failed to create task');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateTaskPayload) => taskApi.updateTask(taskToEdit!.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_STATS });
      onClose();
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message ?? 'Failed to update task');
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isEditing) {
      updateMutation.mutate({ title, description, status });
    } else {
      createMutation.mutate({ title, description, status });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div
        className="bg-[var(--color-surface)] w-full max-w-md rounded-[var(--radius-xl)] shadow-lg flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
          <h2 className="text-lg font-semibold">{isEditing ? 'Edit Task' : 'Create Task'}</h2>
          <button
            onClick={onClose}
            className="p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-gray-100)] rounded-md transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col p-4 gap-4">
          <Input
            label="Task Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Update landing page copy"
            autoFocus
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-text-primary)]">Description (optional)</label>
            <textarea
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus-ring focus:border-[var(--color-brand-400)] focus:outline-none min-h-[100px] resize-y"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details about this task..."
            />
          </div>

          {isEditing && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--color-text-primary)]">Status</label>
              <select
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)] focus-ring focus:border-[var(--color-brand-400)] focus:outline-none"
                value={status}
                onChange={(e) => setStatus(e.target.value as Task['status'])}
              >
                {STATUS_FILTER_OPTIONS.filter((opt) => opt.value !== '').map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error != null && (
            <div className="p-3 mt-2 rounded-[var(--radius-md)] bg-red-50 text-red-600 text-sm border border-red-100">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[var(--color-border)]">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isPending}>
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
