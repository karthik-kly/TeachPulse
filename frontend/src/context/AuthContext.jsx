import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService.js';
import { UNAUTHORIZED_EVENT } from '../services/api.js';
import { TOKEN_KEY, clearToken, getToken, setToken } from '../services/tokenStore.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  // status: loading | authed | anon | error (token kept, server unreachable)
  const [session, setSession] = useState(() => ({ status: getToken() ? 'loading' : 'anon', user: null, error: null }));

  const restore = useCallback(async () => {
    const token = getToken();
    if (!token) return setSession({ status: 'anon', user: null, error: null });
    setSession({ status: 'loading', user: null, error: null });
    try {
      const { user } = await authService.getMe();
      if (getToken() === token) setSession({ status: 'authed', user, error: null });
    } catch (error) {
      // 401 is handled by the interceptor. Other failures must not log the person out.
      if (error.status !== 401 && getToken() === token) setSession({ status: 'error', user: null, error });
    }
  }, []);

  useEffect(() => {
    restore();
    const onExpired = () => {
      setSession({ status: 'anon', user: null, error: null });
      toast.error('Your session has ended. Log in again.');
    };
    const onStorage = (e) => (e.key === TOKEN_KEY || e.key === null) && restore(); // other tabs
    window.addEventListener(UNAUTHORIZED_EVENT, onExpired);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, onExpired);
      window.removeEventListener('storage', onStorage);
    };
  }, [restore, toast]);

  const signIn = useCallback(async (request) => {
    const { token, user } = await request;
    setToken(token);
    setSession({ status: 'authed', user, error: null });
    return user;
  }, []);

  const logout = useCallback(() => {
    // The backend has no logout route: discarding the token ends the session here.
    clearToken();
    setSession({ status: 'anon', user: null, error: null, loggedOut: true });
    toast.success('Logged out');
  }, [toast]);

  const value = useMemo(
    () => ({
      ...session,
      retry: restore,
      login: (credentials) => signIn(authService.login(credentials)),
      register: (details) => signIn(authService.register(details)),
      logout,
    }),
    [session, restore, signIn, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
