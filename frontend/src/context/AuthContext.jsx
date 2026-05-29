import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(() => {
    try { const s = localStorage.getItem('userInfo'); return s ? JSON.parse(s) : null; }
    catch { localStorage.removeItem('userInfo'); return null; }
  });

  const loginUser = (data) => { localStorage.setItem('userInfo', JSON.stringify(data)); setUserInfo(data); };
  const logoutUser = () => { localStorage.removeItem('userInfo'); setUserInfo(null); };

  return <AuthContext.Provider value={{ userInfo, loginUser, logoutUser }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be within AuthProvider');
  return ctx;
};