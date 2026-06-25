import { useQuery } from '@tanstack/react-query';
import { taskApi } from '@/features/tasks/api/taskApi';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

export function DashboardPage(): React.ReactElement {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.TASK_STATS,
    queryFn: taskApi.getTaskStats,
  });

  if (isLoading) {
    return (
      <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
    );
  }

  if (isError || !stats) {
    return <div style={{ color: 'var(--color-error)' }}>Failed to load dashboard stats.</div>;
  }

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Here's what's going on with your tasks.</p>
        </div>
        <Link to={ROUTES.TASKS} className="btn-add-task" style={{ textDecoration: 'none' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Task
        </Link>
      </div>

      <div className="kpi-row">
        <div className="kpi-card kpi-total">
          <div className="kpi-label">Total Tasks</div>
          <div className="kpi-value">{stats.total}</div>
        </div>
        <div className="kpi-card kpi-pending">
          <div className="kpi-label">Pending</div>
          <div className="kpi-value">{stats.pending}</div>
        </div>
        <div className="kpi-card kpi-progress">
          <div className="kpi-label">In Progress</div>
          <div className="kpi-value">{stats.inProgress}</div>
        </div>
        <div className="kpi-card kpi-done">
          <div className="kpi-label">Completed</div>
          <div className="kpi-value">{stats.completed}</div>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: '600', marginBottom: '1rem' }}>Recent Activity</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {stats.recentTasks.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No recent tasks found.
            </div>
          ) : (
            stats.recentTasks.map((task) => (
              <div key={task.id} className="task-card" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontWeight: '500' }}>{task.title}</span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                  </span>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
