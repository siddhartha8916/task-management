import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { ROUTES } from '@/constants';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import type { LoginPayload } from '@/types';
import axios from 'axios';

import { tokenService } from '@/shared/services/tokenService';

export function LoginPage(): React.ReactElement {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoginPayload>({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      tokenService.setToken(data.token);
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
    onError: (err) => {
      if (axios.isAxiosError(err) && err.response?.data?.error?.message) {
        setError(err.response.data.error.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    loginMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface-subtle)] p-4">
      <div className="card w-full max-w-md p-8 flex flex-col gap-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Sign in to manage your tasks and projects
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@company.com"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
          />

          {error != null && (
            <div className="p-3 rounded-[var(--radius-md)] bg-red-50 text-red-600 text-sm border border-red-100">
              {error}
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            loading={loginMutation.isPending}
            className="mt-2"
          >
            Sign In
          </Button>
        </form>

        <div className="text-center text-sm text-[var(--color-text-secondary)]">
          Don't have an account?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-medium text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)] transition-colors focus-ring rounded-sm"
          >
            Sign up for free
          </Link>
        </div>
      </div>
    </div>
  );
}
