import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, logoutUser, getMe } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await getMe();
      setUser(data.data.user);
    } catch {
      localStorage.removeItem('accessToken');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  const login = async (email, password, role = 'customer') => {
    const { data } = await loginUser({ email, password, role });
    localStorage.setItem('accessToken', data.data.accessToken);
    setUser(data.data.user);
    return data.data;
  };

  const register = async (formData) => {
    const { data } = await registerUser(formData);
    localStorage.setItem('accessToken', data.data.accessToken);
    setUser({ id: data.data.customer.id, name: data.data.customer.name, email: data.data.customer.email, userType: 'customer' });
    return data.data;
  };

  const logout = async () => {
    try { await logoutUser(); } catch {}
    localStorage.removeItem('accessToken');
    setUser(null);
  };

  const isAdmin = user?.userType === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
