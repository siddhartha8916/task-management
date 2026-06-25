import { render, screen, fireEvent, waitFor } from '@/tests/test-utils';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { RegisterPage } from './RegisterPage';
import { authApi } from '../api/authApi';
import { tokenService } from '@/shared/services/tokenService';

vi.mock('../api/authApi', () => ({
  authApi: {
    register: vi.fn(),
  },
}));

vi.mock('@/shared/services/tokenService', () => ({
  tokenService: {
    setToken: vi.fn(),
  },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('RegisterPage', () => {
  it('renders register form', () => {
    render(<RegisterPage />);
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('handles successful registration', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '1', name: 'Test', email: 'test@test.com' };
    vi.mocked(authApi.register).mockResolvedValueOnce({
      user: mockUser,
      token: 'fake-token',
    });

    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), 'Test');
    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        name: 'Test',
        email: 'test@test.com',
        password: 'password123',
      }, expect.anything());
      expect(tokenService.setToken).toHaveBeenCalledWith('fake-token');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
    });
  });
});
