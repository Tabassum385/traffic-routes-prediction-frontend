import { createContext, useContext, useMemo, useState } from "react";
import { loginUser, signupUser, updateUserProfile } from "../services/api";

const STORAGE_KEY = "traffic_maps_user";
const NOTIFICATION_KEY = "traffic_maps_account_notifications";
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

function readStoredNotifications(userId) {
  try {
    const raw = localStorage.getItem(NOTIFICATION_KEY);
    const all = raw ? JSON.parse(raw) : {};
    return all[String(userId)] || [];
  } catch {
    return [];
  }
}

function persistNotification(userId, notification) {
  try {
    const raw = localStorage.getItem(NOTIFICATION_KEY);
    const all = raw ? JSON.parse(raw) : {};
    const key = String(userId);
    const current = all[key] || [];
    all[key] = [notification, ...current].slice(0, 20);
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(all));
  } catch {
    // Local notification history is optional.
  }
}

function createAccountNotification(type, title, message) {
  return {
    id: `${type}-${Date.now()}`,
    type,
    title,
    message,
    created_at: new Date().toISOString(),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = async (payload) => {
    const data = await loginUser(payload);
    setUser(data.user);
    persistUser(data.user);
    persistNotification(
      data.user.id,
      createAccountNotification(
        "login",
        "New device login",
        "Your account was signed in from this browser."
      )
    );
    return data.user;
  };

  const signup = async (payload) => {
    const data = await signupUser(payload);
    setUser(data.user);
    persistUser(data.user);
    persistNotification(
      data.user.id,
      createAccountNotification("profile", "Profile updated", "Your Traffic Maps account was created.")
    );
    return data.user;
  };

  const logout = () => {
    setUser(null);
    persistUser(null);
  };

  const updateProfile = async (patch) => {
    if (!user) return null;
    const data = await updateUserProfile({ ...patch, id: user.id });
    setUser(data.user);
    persistUser(data.user);
    if (patch.password) {
      persistNotification(
        data.user.id,
        createAccountNotification("password", "Password changed", "Your account password was updated.")
      );
    }
    persistNotification(
      data.user.id,
      createAccountNotification("profile", "Profile updated", "Your profile information was saved.")
    );
    return data.user;
  };

  const accountNotifications = user ? readStoredNotifications(user.id) : [];

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      login,
      signup,
      logout,
      updateProfile,
      accountNotifications,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
