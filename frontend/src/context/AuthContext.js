import React, { createContext, useState, useContext, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const persistUser = (nextUser) => {
    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const signup = useCallback(async ({ username, email, password }) => {
    const { data } = await api.post("/auth/signup", { username, email, password });
    localStorage.setItem("token", data.token);
    persistUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    persistUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // Merge a partial update (e.g. new bio/avatar) into the current user
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem("user", JSON.stringify(next));
      return next;
    });
  }, []);

  // Optimistically add/remove a followed user id from the local "following"
  // list, so every PostCard/Profile reflects a follow action immediately
  // without everyone having to refetch /auth/me.
  const setFollowingLocal = useCallback((targetUserId, isNowFollowing) => {
    setUser((prev) => {
      if (!prev) return prev;
      const current = prev.following || [];
      const next = isNowFollowing
        ? [...new Set([...current, targetUserId])]
        : current.filter((id) => id !== targetUserId);
      const updated = { ...prev, following: next };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Refresh full profile data from the server (e.g. on app load)
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      persistUser(data);
      return data;
    } catch (err) {
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        signup,
        login,
        logout,
        updateUser,
        setFollowingLocal,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
