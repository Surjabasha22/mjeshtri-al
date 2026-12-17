import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import supabase from '../lib/supabase';
import { checkAdmin } from '../lib/api';

const AuthContext = createContext({
  user: null, token: null, isAdmin: false, loading: true,
  login: async () => {}, logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const verify = useCallback(async (session) => {
    if (!session) { setIsAdmin(false); return; }
    try {
      const ok = await checkAdmin(session.access_token);
      setIsAdmin(ok);
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setToken(session?.access_token ?? null);
      await verify(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_e, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setToken(session?.access_token ?? null);
      await verify(session);
      setLoading(false);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [verify]);

  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const session = data.session;
    setUser(session?.user ?? null);
    setToken(session?.access_token ?? null);
    const admin = await checkAdmin(session.access_token);
    setIsAdmin(admin);
    return { user: session?.user, isAdmin: admin };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setToken(null);
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
