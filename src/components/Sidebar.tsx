import React from "react";
import { useApp } from "./AppContext";
import { motion } from "motion/react";
import { VpaEntranceGate } from "./VpaEntranceGate";
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  User,
  Users,
  Settings,
  FolderTree,
  ShieldAlert,
  HardDrive,
  BarChart3,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  onLogout
}) => {
  const { user } = useApp();

  if (!user) return null;

  const adminMenu = [
    { id: "admin-dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "request-management", label: "Request Worklist", icon: <FileText className="w-5 h-5" /> },
    { id: "employee-management", label: "Employee Directory", icon: <Users className="w-5 h-5" /> },
    { id: "category-management", label: "Request Categories", icon: <FolderTree className="w-5 h-5" /> },
    { id: "reports", label: "Analytical Reports", icon: <BarChart3 className="w-5 h-5" /> },
    { id: "audit-logs", label: "Audit Operations", icon: <ShieldAlert className="w-5 h-5" /> },
    { id: "session-management", label: "Active Sessions", icon: <HardDrive className="w-5 h-5" /> },
  ];

  const employeeMenu = [
    { id: "employee-dashboard", label: "Overview", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "submit-request", label: "New Request", icon: <PlusCircle className="w-5 h-5" /> },
    { id: "my-requests", label: "My Requests", icon: <FileText className="w-5 h-5" /> },
    { id: "profile", label: "Personal Settings", icon: <User className="w-5 h-5" /> },
  ];

  const menuItems = user.role === "Admin" ? adminMenu : employeeMenu;

  return (
    <motion.aside
      animate={{ width: collapsed ? "80px" : "260px" }}
      className="bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-30 transition-all duration-300"
    >
      {/* Sidebar Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 flex-shrink-0">
            <VpaEntranceGate mode="emblem" className="w-full h-full" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col whitespace-nowrap"
            >
              <span className="font-extrabold text-[11px] tracking-wider text-slate-800 dark:text-slate-100 uppercase">
                VPA PORT AUTHORITY
              </span>
              <span className="text-[9px] text-blue-600 dark:text-blue-400 font-extrabold tracking-widest uppercase">
                Enterprise RM
              </span>
            </motion.div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* User Quick Overview */}
      {!collapsed && (
        <div className="p-4 mx-3 my-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400">
              {user.name[0]}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user.name}
              </span>
              <span className="text-[10px] text-slate-400 truncate">{user.email}</span>
              <div className="mt-1 self-start px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 border border-blue-100 dark:border-blue-900">
                {user.role}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu List */}
      <nav className="flex-grow px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 relative group ${
                isActive
                  ? "font-semibold text-[#2563EB] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav"
                  className="absolute left-0 top-1/4 w-1 h-1/2 bg-blue-600 dark:bg-blue-400 rounded-r-md"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`flex-shrink-0 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"}`}>
                {item.icon}
              </div>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="truncate whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
              {collapsed && (
                <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors relative group`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>System Logout</span>}
          {collapsed && (
            <div className="absolute left-full ml-4 px-2 py-1 bg-rose-600 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
              Logout
            </div>
          )}
        </button>
      </div>
    </motion.aside>
  );
};
