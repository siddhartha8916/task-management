import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/features/auth/api/authApi';
import { tokenService } from '@/shared/services/tokenService';
import { ROUTES } from '@/constants';
import { LogOut, Home, ListTodo, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';

export function AppLayout(): React.ReactElement {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = tokenService.getUser();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentTheme = savedTheme ?? (prefersDark ? 'dark' : 'light');
    setTheme(currentTheme);
    document.documentElement.setAttribute('data-theme', currentTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleLogout = async () => {
    await authApi.logout();
    queryClient.clear();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div id="app-screen" className="visible min-h-screen flex flex-col">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo">
          <div className="header-logo-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="header-logo-text">TaskFlow</div>
        </div>

        <div className="header-actions">
          <Link to={ROUTES.DASHBOARD} className="icon-btn" title="Dashboard">
            <Home />
          </Link>
          <Link to={ROUTES.TASKS} className="icon-btn" title="Tasks">
            <ListTodo />
          </Link>
          <button className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <Moon /> : <Sun />}
          </button>
          <div className="header-user">
            <span>{user?.name ?? 'User'}</span>
            <div className="header-avatar">{getInitials(user?.name)}</div>
          </div>
          <button className="icon-btn" title="Logout" onClick={handleLogout}>
            <LogOut />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
