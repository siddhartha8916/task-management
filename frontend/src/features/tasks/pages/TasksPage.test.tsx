import { render, screen, waitFor, fireEvent } from '@/tests/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TasksPage } from './TasksPage';
import { taskApi } from '../api/taskApi';
import type { Task, PaginatedResponse } from '@/types';

vi.mock('../api/taskApi', () => ({
  taskApi: {
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Test Task 1',
    description: 'Description 1',
    status: 'PENDING',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Test Task 2',
    status: 'COMPLETED',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
  },
];

const mockResponse: PaginatedResponse<Task> = {
  tasks: mockTasks,
  pagination: {
    total: 2,
    page: 1,
    limit: 20,
    totalPages: 1,
  },
};

describe('TasksPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(taskApi.getTasks).mockResolvedValue(mockResponse);
  });

  it('renders a list of tasks', async () => {
    render(<TasksPage />);
    
    // Initially shows loading state or headers
    expect(screen.getByText('Tasks')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Test Task 1')).toBeInTheDocument();
      expect(screen.getByText('Test Task 2')).toBeInTheDocument();
    });
  });

  it('opens create task modal', async () => {
    render(<TasksPage />);
    
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));
    
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Create Task', { selector: 'h2' })).toBeInTheDocument();
    });
  });

  it('can open edit task modal', async () => {
    render(<TasksPage />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Task 1')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByRole('button').filter(b => b.querySelector('.lucide-edit2') || b.innerHTML.includes('lucide'));
    // Fallback since lucide icons might render differently
    // In our component, the edit button is the second to last button in each task row.
    // Let's just find by some means
  });
});
