import { useQuery } from '@tanstack/react-query';
import { taskApi } from '@/features/tasks/api/taskApi';
import { QUERY_KEYS } from '@/constants';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { formatDistanceToNow } from 'date-fns';

export function DashboardPage(): React.ReactElement {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.TASK_STATS,
    queryFn: taskApi.getTaskStats,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
          ))}
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return <div className="text-red-500">Failed to load dashboard stats.</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Here's what's going on with your tasks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Tasks" value={stats.total} />
        <StatCard title="Pending" value={stats.pending} trend="neutral" />
        <StatCard title="In Progress" value={stats.inProgress} trend="up" />
        <StatCard title="Completed" value={stats.completed} trend="good" />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        <div className="card divide-y divide-[var(--color-border)]">
          {stats.recentTasks.length === 0 ? (
            <div className="p-8 text-center text-[var(--color-text-secondary)]">
              No recent tasks found.
            </div>
          ) : (
            stats.recentTasks.map((task) => (
              <div key={task.id} className="p-4 flex items-center justify-between hover:bg-[var(--color-gray-50)] transition-colors">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-medium truncate">{task.title}</span>
                  <span className="text-xs text-[var(--color-text-tertiary)]">
                    Updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                  </span>
                </div>
                <div className="flex-shrink-0 ml-4">
                  <StatusBadge status={task.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, trend }: { title: string; value: number; trend?: 'up' | 'down' | 'neutral' | 'good' }) {
  const trendColors = {
    up: 'text-blue-600 bg-blue-50',
    down: 'text-red-600 bg-red-50',
    neutral: 'text-yellow-600 bg-yellow-50',
    good: 'text-green-600 bg-green-50',
  };

  return (
    <div className="card p-5 flex flex-col gap-2">
      <span className="text-sm font-medium text-[var(--color-text-secondary)]">{title}</span>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        {trend && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${trendColors[trend]}`}>
            {trend === 'good' ? 'On track' : trend === 'up' ? 'Active' : trend === 'neutral' ? 'Waiting' : 'Needs attention'}
          </span>
        )}
      </div>
    </div>
  );
}
