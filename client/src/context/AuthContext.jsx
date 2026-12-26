import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.js';
import { onSessionExpired, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // 'loading' while a stored token is checked; 'error' if the server cannot be asked.
  const [status, setStatus] = useState(tokenStore.get() ? 'loading' : 'ready');

  // True after a deliberate sign-out. The next person then starts on their own dashboard.
  const [signedOut, setSignedOut] = useState(false);

  const endSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('ready');
  }, []);
  const logout = useCallback(() => {
    setSignedOut(true);
    endSession();
  }, [endSession]);

  const restoreSession = useCallback(async () => {
    if (!tokenStore.get()) return;
    setStatus('loading');
    try {
      setUser(await authApi.fetchCurrentUser());
      setStatus('ready');
    } catch (error) {
      // A 401 is handled by onSessionExpired. Anything else keeps the token for a retry.
      if (error.response?.status !== 401) setStatus('error');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onSessionExpired(endSession);
    restoreSession();
    return unsubscribe;
  }, [endSession, restoreSession]);

  /** Signs in, or continues with a new token after a password change. */
  const startSession = useCallback(({ user: signedIn, token }) => {
    tokenStore.set(token);
    setUser(signedIn);
    setSignedOut(false);
    setStatus('ready');
  }, []);

  const value = useMemo(() => {
    return {
      user,
      status,
      signedOut,
      isAdmin: user?.role === 'admin',
      login: async (credentials) => startSession(await authApi.login(credentials)),
      register: async (details) => startSession(await authApi.register(details)),
      startSession,
      updateUser: setUser,
      logout,
      restoreSession,
    };
  }, [user, status, signedOut, startSession, logout, restoreSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
