import { render, screen, waitFor } from '@/tests/test-utils';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { LoginPage } from './LoginPage';
import { authApi } from '../api/authApi';
import { tokenService } from '@/shared/services/tokenService';

// Mock the API and token service
vi.mock('../api/authApi', () => ({
  authApi: {
    login: vi.fn(),
  },
}));

vi.mock('@/shared/services/tokenService', () => ({
  tokenService: {
    setToken: vi.fn(),
  },
}));

// Mock react-router-dom navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('LoginPage', () => {
  it('renders login form', () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('handles successful login', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '1', name: 'Test', email: 'test@test.com' };
    vi.mocked(authApi.login).mockResolvedValueOnce({
      user: mockUser,
      token: 'fake-token',
    });

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'password123',
      }, expect.anything());
      expect(tokenService.setToken).toHaveBeenCalledWith('fake-token');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
    });
  });

  it('displays error on failed login', async () => {
    const user = userEvent.setup();
    const errorObj = new Error('Request failed with status code 401') as any;
    errorObj.isAxiosError = true;
    errorObj.response = { data: { error: { message: 'Invalid credentials' } } };

    vi.mocked(authApi.login).mockRejectedValueOnce(errorObj);

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });
});
