import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { ROUTES } from '@/constants';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import type { RegisterPayload } from '@/types';
import axios from 'axios';

import { tokenService } from '@/shared/services/tokenService';

export function RegisterPage(): React.ReactElement {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegisterPayload>({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);

  const registerMutation = useMutation({
    mutationFn: authApi.register,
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
    registerMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface-subtle)] p-4">
      <div className="card w-full max-w-md p-8 flex flex-col gap-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Start organizing your tasks in seconds
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Jane Doe"
          />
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
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            hint="Must be at least 8 characters long"
          />

          {error != null && (
            <div className="p-3 rounded-[var(--radius-md)] bg-red-50 text-red-600 text-sm border border-red-100">
              {error}
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            loading={registerMutation.isPending}
            className="mt-2"
          >
            Create Account
          </Button>
        </form>

        <div className="text-center text-sm text-[var(--color-text-secondary)]">
          Already have an account?{' '}
          <Link
            to={ROUTES.LOGIN}
            className="font-medium text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)] transition-colors focus-ring rounded-sm"
          >
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}
