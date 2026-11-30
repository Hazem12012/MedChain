import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../types'; import { login as loginApi } from '../api/auth';
const TOKEN_KEY = 'medchain_token', USER_KEY = 'medchain_user';
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [token, setToken] = useState<string | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { try { const t = localStorage.getItem(TOKEN_KEY), u = localStorage.getItem(USER_KEY); if (t && u) { setToken(t); setUser(JSON.parse(u)); } } catch {} finally { setLoading(false); } }, []);
  const signIn = async (employeeId: string, password: string) => { const res = await loginApi(employeeId, password); localStorage.setItem(TOKEN_KEY, res.token); localStorage.setItem(USER_KEY, JSON.stringify(res.user)); setToken(res.token); setUser(res.user); return res.user; };
  const signOut = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setToken(null); setUser(null); };
  return <AuthContext.Provider value={useMemo(() => ({ user, token, loading, signIn, signOut }), [user, token, loading])}>{children}</AuthContext.Provider>;
}
const AuthContext = createContext<any>(undefined);
export const useAuth = () => { const ctx = useContext(AuthContext); if (!ctx) throw new Error('AuthProvider'); return ctx; };
