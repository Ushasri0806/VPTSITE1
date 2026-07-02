import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { UserSession } from "../types";
import { ShieldAlert, LogOut, Laptop, Clock, Search, RefreshCw, X } from "lucide-react";

export const SessionManagement: React.FC = () => {
  const { addToast, triggerRefresh, refreshData, user } = useApp();
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await api.get("/sessions");
      setSessions(res.data.sessions);
    } catch (err) {
      console.error("Failed to load active system sessions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [triggerRefresh]);

  const handleForceLogout = async (s: UserSession) => {
    if (s.employee_id === user?.emp_id) {
      addToast("error", "Self-Termination Blocked", "You are not permitted to terminate your active working session from this console.");
      return;
    }

    try {
      await api.post(`/sessions/${s.session_id}/terminate`);
      addToast("success", "Session Terminated", `Forcefully logged out ${s.employee_name} (${s.employee_id}).`);
      refreshData();
    } catch (err: any) {
      addToast("error", "Failed Termination", err.response?.data?.error || "Error terminating active user session");
    }
  };

  const filteredSessions = sessions.filter((s) =>
    s.employee_name.toLowerCase().includes(search.toLowerCase()) ||
    s.employee_id.toLowerCase().includes(search.toLowerCase()) ||
    s.session_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="session-management-page" className="space-y-6">
      {/* Introduction banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">User Session Administration</h2>
          <p className="text-xs text-slate-400">Monitor live connections, IP trackers, and terminate/Force Logout suspicious active user workloads.</p>
        </div>
        <button
          onClick={fetchSessions}
          className="p-2 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 transition shadow-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Query filter bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="relative max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Active Operator names, IDs, or Session IDs..."
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Live sessions table card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-32">Session Token</th>
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Workspace Role</th>
                <th className="py-3 px-4">Connection Tracker</th>
                <th className="py-3 px-4 w-44">Login Timestamp</th>
                <th className="py-3 px-4 w-28 text-center">Status</th>
                <th className="py-3 px-4 w-28 text-center">Force Kill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-12" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-14 mx-auto" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-8 mx-auto" /></td>
                  </tr>
                ))
              ) : filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">No live active operator sessions found in registry.</td>
                </tr>
              ) : (
                filteredSessions.map((s) => (
                  <tr key={s.session_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 tracking-wider">
                      {s.session_id.substring(0, 8)}...
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {s.employee_name}
                      <span className="block text-[9px] font-semibold text-slate-400 font-mono mt-0.5">{s.employee_id}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        s.role === "Admin" ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40" : "bg-slate-100 text-slate-500"
                      }`}>
                        {s.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-[10px] font-mono">
                          <Laptop className="w-3.5 h-3.5 text-slate-400" />
                          <span>{s.device} • {s.browser}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">IP: {s.ip}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400">
                      {new Date(s.login_time).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                        s.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400"
                          : "bg-slate-100 text-slate-400"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => handleForceLogout(s)}
                          disabled={s.employee_id === user?.emp_id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                          title={s.employee_id === user?.emp_id ? "Cannot terminate self" : "Force Terminate Session"}
                        >
                          <LogOut className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
