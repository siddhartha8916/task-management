import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { authApi } from '@/features/auth/api/authApi';
import { tokenService } from '@/shared/services/tokenService';
import { ROUTES } from '@/constants';

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 px-3 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-colors focus-ring',
          isActive
            ? 'bg-[var(--color-gray-100)] text-[var(--color-text-primary)]'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-gray-50)] hover:text-[var(--color-text-primary)]',
        ].join(' ')
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}

export function AppLayout(): React.ReactElement {
  const navigate = useNavigate();
  const user = tokenService.getUser();

  const handleLogout = () => {
    authApi.logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[var(--color-surface-subtle)]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col hidden md:flex">
        <div className="h-14 flex items-center px-6 border-b border-[var(--color-border)]">
          <span className="font-bold tracking-tight text-lg">TaskApp</span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavItem
            to={ROUTES.DASHBOARD}
            label="Dashboard"
            icon={
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            }
          />
          <NavItem
            to={ROUTES.TASKS}
            label="Tasks"
            icon={
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            }
          />
        </nav>

        <div className="p-4 border-t border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user?.name ?? 'User'}</span>
              <span className="text-xs text-[var(--color-text-secondary)] truncate">{user?.email ?? ''}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-[var(--color-text-secondary)] hover:text-red-600 hover:bg-red-50 rounded-[var(--radius-md)] transition-colors focus-ring"
              title="Logout"
            >
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between px-4 md:hidden">
          <span className="font-bold tracking-tight text-lg">TaskApp</span>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-red-600 transition-colors"
          >
            Logout
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
