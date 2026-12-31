import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check auth session on load
  const checkAuth = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success && res.data.user) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
      localStorage.removeItem('wedding_auth_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const loginGuest = async (username, passcode) => {
    const res = await api.post('/auth/guest', { username, passcode });
    if (res.data.success) {
      if (res.data.token) {
        localStorage.setItem('wedding_auth_token', res.data.token);
      }
      setUser(res.data.user);
      return res.data;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const loginGuestWithInvitation = async (invitationToken) => {
    const res = await api.post('/auth/guest/qr', { invitationToken });
    if (res.data.success) {
      if (res.data.token) {
        localStorage.setItem('wedding_auth_token', res.data.token);
      }
      setUser(res.data.user);
      return res.data;
    }
    throw new Error(res.data.message || 'QR login failed');
  };

  const loginAdmin = async (email, password) => {
    const res = await api.post('/auth/admin', { email, password });
    if (res.data.success) {
      if (res.data.token) {
        localStorage.setItem('wedding_auth_token', res.data.token);
      }
      setUser(res.data.user);
      return res.data;
    }
    throw new Error(res.data.message || 'Admin login failed');
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore
    } finally {
      setUser(null);
      localStorage.removeItem('wedding_auth_token');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        isGuest: user?.role === 'guest',
        loginGuest,
        loginGuestWithInvitation,
        loginAdmin,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
