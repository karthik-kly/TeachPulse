import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

const auth = vi.hoisted(() => ({ value: {} }));
vi.mock('../context/AuthContext.jsx', () => ({ useAuth: () => auth.value }));

const show = (status) => {
  auth.value = { status };
  render(
    <MemoryRouter initialEntries={['/bookmarks']}>
      <Routes>
        <Route element={<ProtectedRoute />}><Route path="/bookmarks" element={<p>private</p>} /></Route>
        <Route path="/login" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('ProtectedRoute', () => {
  it('redirects signed-out visitors', () => { show('anon'); expect(screen.getByText('login page')).toBeTruthy(); });
  it('renders for signed-in users', () => { show('authed'); expect(screen.getByText('private')).toBeTruthy(); });
  it('waits while the session is checked', () => { show('loading'); expect(screen.queryByText('private')).toBeNull(); expect(screen.queryByText('login page')).toBeNull(); });
});
