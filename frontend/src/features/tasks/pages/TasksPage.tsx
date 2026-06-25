import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { QUERY_KEYS, STATUS_FILTER_OPTIONS, SORT_OPTIONS } from '@/constants';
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
    <div>
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Tasks</h1>
          <p className="dashboard-subtitle">Manage and organize all your project tasks.</p>
        </div>
        <button className="btn-primary" style={{ width: 'auto' }} onClick={handleOpenCreate}>
          <Plus style={{ width: '16px', height: '16px', marginRight: '8px' }} />
          Create Task
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-faint)' }}>
            <Search style={{ width: '16px', height: '16px' }} />
          </div>
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search tasks..."
            value={query.search}
            onChange={handleSearchChange}
          />
        </div>
        <select
          className="form-input"
          style={{ width: 'auto' }}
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
          className="form-input"
          style={{ width: 'auto' }}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '80px', width: '100%' }} />
          ))}
        </div>
      ) : isError ? (
        <div style={{ color: 'var(--color-error)' }}>
          Failed to load tasks. Please try again.
        </div>
      ) : data?.tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--color-text-muted)' }}>
          <p style={{ fontWeight: '500' }}>No tasks found</p>
          <p style={{ fontSize: 'var(--text-sm)' }}>Try adjusting your filters or create a new task.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {data?.tasks.map((task) => (
            <div key={task.id} className="task-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontWeight: '600' }}>{task.title}</span>
                  <StatusBadge status={task.status} />
                </div>
                {task.description && (
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                    {task.description}
                  </p>
                )}
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)' }}>
                  Created {format(new Date(task.createdAt), 'MMM d, yyyy')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="icon-btn"
                  onClick={() => handleOpenEdit(task)}
                >
                  <Edit2 />
                </button>
                <button
                  className="icon-btn"
                  style={{ color: 'var(--color-error)' }}
                  onClick={() => handleDelete(task.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination (simple next/prev implementation) */}
      {data && data.pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            Showing page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn-primary"
              style={{ width: 'auto', background: 'var(--color-surface-2)', color: 'var(--color-text)' }}
              disabled={query.page === 1}
              onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
            >
              Previous
            </button>
            <button
              className="btn-primary"
              style={{ width: 'auto', background: 'var(--color-surface-2)', color: 'var(--color-text)' }}
              disabled={query.page === data.pagination.totalPages}
              onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
            >
              Next
            </button>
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
