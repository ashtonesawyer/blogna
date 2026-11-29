import { useEffect, useState } from 'react';
import AuthContext from './AuthContext';

// main function for managing authentication
const AuthProvider = function AuthProvider({ children }) {
  // store current user and authentication loading state
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // retrieve authenticated user when app loads
  useEffect(() => {
    let active = true;

    const checkAuth = async function checkAuth() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'same-origin',
          cache: 'no-store',
        });

        // update authenticated user
        if (response.ok) {
          const data = await response.json();

          if (active) {
            setUser(data.user);
          }
        } else if (response.status === 401 && active) {
          // clear user if session is invalid or expired
          setUser(null);
        }
      } catch (err) {
        console.error('Unable to retrieve authenticated user:', err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    // check authentication when app loads
    checkAuth();

    // check session status every min
    const interval = setInterval(checkAuth, 60000);

    // clean up when provider is unmounted
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // authenticate user through backend
  const login = async function login(email, password) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'same-origin',
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    // check if login was unsuccessful
    if (!response.ok) {
      throw new Error(data.errors?.[0]?.message || data.msg || 'Unable to log in.');
    }

    // retrieve authenticated user after login
    const userResponse = await fetch('/api/auth/me', {
      credentials: 'same-origin',
      cache: 'no-store',
    });

    if (!userResponse.ok) {
      setUser(null);
      throw new Error('Unable to retrieve authenticated user.');
    }

    const userData = await userResponse.json();

    setUser(userData.user);
  };

  // log user out through backend
  const logout = async function logout() {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });

    if (!response.ok) {
      throw new Error('Unable to log out.');
    }

    // clear authenticated user
    setUser(null);
  };

  // provide authentication info to components
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
