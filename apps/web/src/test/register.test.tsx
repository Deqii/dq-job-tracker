import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthProvider } from '../hooks/AuthProvider';
import { RegisterPage } from '../pages/RegisterPage';

vi.mock('../lib/api', () => {
  const post = vi.fn();
  return {
    api: { post },
    getErrorMessage: (err: unknown) => (err instanceof Error ? err.message : 'error'),
    getStoredAuth: () => ({ token: null, user: null }),
    storeAuth: vi.fn(),
    clearStoredAuth: vi.fn(),
  };
});

const { api } = await import('../lib/api');
const postMock = vi.mocked(api.post);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('RegisterPage', () => {
  it('shows the mismatch alert and does not register when the passwords differ', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email'), 'tio@example.com');
    await user.type(screen.getByLabelText('Password'), 'password1');
    await user.type(screen.getByLabelText('Confirm password'), 'password2');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Passwords don't match");
    expect(screen.getByLabelText(/Confirm password/)).toHaveAttribute('aria-invalid', 'true');
    expect(postMock).not.toHaveBeenCalled();
  });
});
