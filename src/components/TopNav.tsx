import React, { useState, useEffect } from "react";
import { useApp } from "./AppContext";
import { Bell, Sun, Moon, LogOut, User, Check, Shield } from "lucide-react";

interface TopNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  onLogout: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  onLogout
}) => {
  const {
    user,
    isDarkMode,
    toggleDarkMode,
    notifications,
    markNotificationsAsRead
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [timeStr, setTimeStr] = useState("");

  // Sync Live Clock in UTC
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getBreadcrumbs = () => {
    const parts = ["Visakhapatnam Port Authority"];
    if (user?.role === "Admin") {
      parts.push("Admin Portal");
    } else {
      parts.push("Employee Portal");
    }

    const labels: { [key: string]: string } = {
      "admin-dashboard": "Dashboard Analytics",
      "request-management": "Request Worklist",
      "employee-management": "Employee Directory",
      "category-management": "Request Categories",
      "reports": "Analytical Reports",
      "audit-logs": "Audit Operations",
      "session-management": "Active Sessions",
      "employee-dashboard": "Overview",
      "submit-request": "New Request",
      "my-requests": "My Requests",
      "profile": "Personal Settings",
      "request-details": "Request Thread"
    };

    if (labels[activeTab]) {
      parts.push(labels[activeTab]);
    }
    return parts;
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Left side: Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-400 dark:text-slate-500">
        {getBreadcrumbs().map((part, i, arr) => (
          <React.Fragment key={part}>
            <span className={i === arr.length - 1 ? "text-slate-800 dark:text-slate-200 font-semibold" : ""}>
              {part}
            </span>
            {i < arr.length - 1 && <span>/</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Right side: Utilities */}
      <div className="flex items-center gap-4">
        {/* Live Clock */}
        <div className="hidden md:flex items-center gap-1 px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-800/60">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tracking-wider">
            {timeStr}
          </span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
          title="Toggle visual theme"
        >
          {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-blue-600" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-100">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markNotificationsAsRead();
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 font-semibold flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800/40">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">No active alerts</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/20 ${
                        !n.read ? "bg-blue-50/20 dark:bg-blue-950/10" : ""
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 leading-tight">
                          {n.title}
                        </span>
                        {!n.read && <span className="w-1.5 h-1.5 bg-blue-600 rounded-full flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-normal">{n.description}</p>
                      <span className="text-[9px] text-slate-400 font-mono block mt-2">
                        {new Date(n.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Summary */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow shadow-blue-500/20">
              {user?.name[0]}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.name}</span>
              <span className="text-[9px] text-slate-400 font-medium tracking-wide uppercase">
                {user?.role}
              </span>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              <div className="p-4 flex flex-col gap-1">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{user?.name}</span>
                <span className="text-xs text-slate-400 leading-none">{user?.email}</span>
                <span className="text-[10px] text-slate-400 mt-1 font-mono">{user?.department}</span>
              </div>
              <div className="p-2 space-y-0.5">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setActiveTab(user?.role === "Admin" ? "admin-dashboard" : "profile");
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 flex items-center gap-2 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>My Profile</span>
                </button>
                {user?.role === "Admin" && (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setActiveTab("session-management");
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 flex items-center gap-2 transition-colors"
                  >
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span>System Administration</span>
                  </button>
                )}
              </div>
              <div className="p-2">
                <button
                  onClick={onLogout}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
