import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = async () => {
    const token = localStorage.getItem('sv_token');
    if (!token) {
      setUser(null);
      setVendor(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setVendor(data.vendor || null);
    } catch {
      localStorage.removeItem('sv_token');
      setUser(null);
      setVendor(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshMe();
  }, []);

  const loginWithToken = (token, nextUser, nextVendor = null) => {
    localStorage.setItem('sv_token', token);
    setUser(nextUser);
    setVendor(nextVendor);
  };

  const logout = () => {
    localStorage.removeItem('sv_token');
    setUser(null);
    setVendor(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        vendor,
        setVendor,
        loading,
        loginWithToken,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
