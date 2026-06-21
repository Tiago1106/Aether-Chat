import { useState } from 'react';
import { authApi, TOKEN_STORAGE_KEY, type AuthUser } from '@/lib/api';

function readStoredUser(): AuthUser | null {
  const raw = localStorage.getItem('aether_user');
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);

  function persistSession(accessToken: string, authUser: AuthUser): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    localStorage.setItem('aether_user', JSON.stringify(authUser));
    setToken(accessToken);
    setUser(authUser);
  }

  async function login(email: string, password: string): Promise<void> {
    const data = await authApi.login(email, password);
    persistSession(data.accessToken, data.user);
  }

  async function register(email: string, password: string): Promise<void> {
    const data = await authApi.register(email, password);
    persistSession(data.accessToken, data.user);
  }

  function logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem('aether_user');
    setToken(null);
    setUser(null);
  }

  return {
    token,
    user,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };
}
