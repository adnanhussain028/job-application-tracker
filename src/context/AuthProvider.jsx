import { useEffect, useState } from "react";
import AuthContext from "./AuthContext.js";

import {
  loginUser,
  registerUser,
  googleLogin,
  linkGoogleAccount,
  logoutUser,
  getCurrentUser,
} from "../api/auth.api.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Restore authentication after page refresh
  useEffect(() => {
    let ignore = false;

    const checkAuth = async () => {
      try {
        const data = await getCurrentUser();

        if (!ignore) {
          setUser(data.user);
        }
      } catch (error) {
        if (!ignore) {
          setUser(null);

          if (error.response?.status !== 401) {
            setAuthError("Unable to verify your session.");
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      ignore = true;
    };
  }, []);

  // Register
  const register = async (userData) => {
    const data = await registerUser(userData);

    return data;
  };

  // Manual login
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setUser(data.user);
    setAuthError(null);

    return data;
  };

  // Google login
  const loginWithGoogle = async (credential) => {
    const data = await googleLogin(credential);

    setUser(data.user);
    setAuthError(null);

    return data;
  };

  // Link Google account
  const linkGoogle = async (credential, password) => {
    const data = await linkGoogleAccount(credential, password);

    setUser((currentUser) =>
      currentUser?.id === data.user.id
        ? { ...currentUser, ...data.user }
        : currentUser,
    );

    return data;
  };

  // Logout
  const logout = async () => {
    await logoutUser();

    setUser(null);
    setAuthError(null);
  };

  const value = {
    user,
    loading,
    authError,
    isAuthenticated: Boolean(user),
    register,
    login,
    loginWithGoogle,
    linkGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
