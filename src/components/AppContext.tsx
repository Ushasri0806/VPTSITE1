import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types";
import { api } from "../lib/api";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  description?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  type: "info" | "success" | "warning";
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  token: string | null;
  setToken: (token: string | null) => void;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage["type"], title: string, description?: string) => void;
  removeToast: (id: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: NotificationItem[];
  markNotificationsAsRead: () => void;
  addNotification: (type: NotificationItem["type"], title: string, description: string) => void;
  triggerRefresh: number;
  refreshData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [sessionId, setSessionIdState] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [triggerRefresh, setTriggerRefresh] = useState<number>(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "N1",
      title: "Welcome to Visakhapatnam Port Authority Request Portal",
      description: "You have securely authenticated. Familiarize yourself with the request channels.",
      timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
      read: false,
      type: "info"
    },
    {
      id: "N2",
      title: "Request REQ5001 Approved",
      description: "Your server access request REQ5001 has been marked completed by Administrator.",
      timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      read: true,
      type: "success"
    }
  ]);

  // Sync token, user, and session from localStorage on startup
  useEffect(() => {
    const savedToken = localStorage.getItem("vpa_token");
    const savedSession = localStorage.getItem("vpa_session_id");
    const savedUserStr = localStorage.getItem("vpa_user");

    if (savedToken && savedUserStr) {
      setTokenState(savedToken);
      setSessionIdState(savedSession);
      try {
        setUserState(JSON.parse(savedUserStr));
      } catch (e) {
        // clear corrupted
        localStorage.clear();
      }
    }

    // Load dark mode preference
    const isDark = localStorage.getItem("vpa_dark_mode") === "true";
    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Sync state helpers
  const setUser = (u: User | null) => {
    setUserState(u);
    if (u) {
      localStorage.setItem("vpa_user", JSON.stringify(u));
    } else {
      localStorage.removeItem("vpa_user");
    }
  };

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) {
      localStorage.setItem("vpa_token", t);
    } else {
      localStorage.removeItem("vpa_token");
    }
  };

  const setSessionId = (id: string | null) => {
    setSessionIdState(id);
    if (id) {
      localStorage.setItem("vpa_session_id", id);
    } else {
      localStorage.removeItem("vpa_session_id");
    }
  };

  // Toast utilities
  const addToast = (type: ToastMessage["type"], title: string, description?: string) => {
    const id = "toast_" + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, description }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Dark Mode toggles
  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    localStorage.setItem("vpa_dark_mode", String(nextDark));
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Notifications
  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (type: NotificationItem["type"], title: string, description: string) => {
    const id = "notif_" + Math.random().toString(36).substring(2, 9);
    setNotifications((prev) => [
      {
        id,
        title,
        description,
        timestamp: new Date().toISOString(),
        read: false,
        type
      },
      ...prev
    ]);
  };

  const refreshData = () => {
    setTriggerRefresh((prev) => prev + 1);
  };

  // Listen to forced logout events from API interceptor
  useEffect(() => {
    const handleForceLogout = () => {
      setUserState(null);
      setTokenState(null);
      setSessionIdState(null);
      addToast("error", "Session Expired", "Your session was terminated or has timed out due to inactivity.");
    };

    window.addEventListener("vpa_force_logout", handleForceLogout);
    return () => {
      window.removeEventListener("vpa_force_logout", handleForceLogout);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        sessionId,
        setSessionId,
        toasts,
        addToast,
        removeToast,
        isDarkMode,
        toggleDarkMode,
        notifications,
        markNotificationsAsRead,
        addNotification,
        triggerRefresh,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
