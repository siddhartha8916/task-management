import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { QUERY_KEYS, STATUS_FILTER_OPTIONS, SORT_OPTIONS } from '@/constants';
import { Button } from '@/shared/components/Button';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { TaskModal } from '../components/TaskModal';
import type { Task, TaskQuery } from '@/types';
import { format } from 'date-fns';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';

export function TasksPage(): React.ReactElement {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState<TaskQuery>({
    status: '',
    sort: 'newest',
    search: '',
    page: 1,
    limit: 20,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: [...QUERY_KEYS.TASKS, query],
    queryFn: () => taskApi.getTasks(query),
  });

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_STATS });
    },
  });

  const handleOpenCreate = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setQuery((prev) => ({ ...prev, status: e.target.value as TaskQuery['status'], page: 1 }));
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setQuery((prev) => ({ ...prev, sort: e.target.value as TaskQuery['sort'], page: 1 }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Manage and organize all your project tasks.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate}>
          <Plus className="size-4" />
          Create Task
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--color-text-tertiary)]">
            <Search className="size-4" />
          </div>
          <input
            type="text"
            className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-3 text-sm focus-ring focus:border-[var(--color-brand-400)] focus:outline-none"
            placeholder="Search tasks..."
            value={query.search}
            onChange={handleSearchChange}
          />
        </div>
        <select
          className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus-ring focus:border-[var(--color-brand-400)] focus:outline-none"
          value={query.status}
          onChange={handleStatusChange}
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus-ring focus:border-[var(--color-brand-400)] focus:outline-none"
          value={query.sort}
          onChange={handleSortChange}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-[var(--radius-md)] bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="p-4 text-red-600 bg-red-50 rounded-[var(--radius-md)]">
          Failed to load tasks. Please try again.
        </div>
      ) : data?.tasks.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[var(--color-border)] rounded-[var(--radius-lg)] bg-[var(--color-surface-subtle)]">
          <p className="text-[var(--color-text-secondary)] font-medium">No tasks found</p>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-1">Try adjusting your filters or create a new task.</p>
        </div>
      ) : (
        <div className="card divide-y divide-[var(--color-border)]">
          {data?.tasks.map((task) => (
            <div key={task.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--color-gray-50)] transition-colors">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-[var(--color-text-primary)] truncate">
                    {task.title}
                  </span>
                  <StatusBadge status={task.status} size="sm" />
                </div>
                {task.description && (
                  <p className="text-sm text-[var(--color-text-secondary)] line-clamp-1">
                    {task.description}
                  </p>
                )}
                <div className="text-xs text-[var(--color-text-tertiary)] mt-1">
                  Created {format(new Date(task.createdAt), 'MMM d, yyyy')}
                </div>
              </div>
              <div className="flex items-center gap-2 sm:self-center self-end flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="!px-2 text-[var(--color-text-secondary)]"
                  onClick={() => handleOpenEdit(task)}
                >
                  <Edit2 className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="!px-2 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => handleDelete(task.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination (simple next/prev implementation) */}
      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <span className="text-sm text-[var(--color-text-secondary)]">
            Showing page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={query.page === 1}
              onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={query.page === data.pagination.totalPages}
              onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}
