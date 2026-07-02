import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { AuditLog } from "../types";
import { Search, ShieldAlert, Clock, RefreshCw, Layers } from "lucide-react";

export const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const itemsPerPage = 10;

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * itemsPerPage;
      const res = await api.get("/audit-logs", {
        params: {
          search: searchTerm,
          action: actionFilter,
          limit: itemsPerPage,
          offset
        }
      });
      setLogs(res.data.logs);
      setTotalRecords(res.data.total);
    } catch (err) {
      console.error("Failed to load audit logging records", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [searchTerm, actionFilter, currentPage]);

  const handleClear = () => {
    setSearchTerm("");
    setActionFilter("");
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  const getActionStyle = (action: string) => {
    if (action.includes("Login") || action.includes("Logout")) {
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
    }
    if (action.includes("Create") || action.includes("Update") || action.includes("Change")) {
      return "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400";
    }
    if (action.includes("Delete") || action.includes("Reject") || action.includes("Cancel")) {
      return "bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400";
    }
    return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400";
  };

  return (
    <div id="audit-trail-logs-page" className="space-y-6">
      {/* Introduction banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Chronological Operations Audit Trail</h2>
          <p className="text-xs text-slate-400">Complete immutable record of employee logins, category updates, request status transitions, and data creations.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 transition shadow-sm cursor-pointer"
          title="Refresh logs trail"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Query filters card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search Operators, details..."
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
          className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
        >
          <option value="">All Action Categories</option>
          <option value="Employee Login">Employee Login</option>
          <option value="Employee Logout">Employee Logout</option>
          <option value="Employee Password Changed">Password Changes</option>
          <option value="Create Employee Profile">Create Employee Profile</option>
          <option value="Update Employee Profile">Update Employee Profile</option>
          <option value="Employee Status Changed">Employee Status Toggle</option>
          <option value="Create Support Request">Create Support Request</option>
          <option value="Update Support Request">Update Support Request</option>
          <option value="Append Request Comment">Append Request Comment</option>
          <option value="Create Request Category">Create Request Category</option>
          <option value="Update Request Category">Update Request Category</option>
        </select>

        <button
          onClick={handleClear}
          className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 font-bold transition cursor-pointer"
        >
          Clear Query
        </button>
      </div>

      {/* Roster table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-32">Timestamp</th>
                <th className="py-3 px-4 w-40">Operator</th>
                <th className="py-3 px-4 w-44">Action Category</th>
                <th className="py-3 px-4">Event Logs Detail</th>
                <th className="py-3 px-4 w-32 text-center">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-24" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16 mx-auto" /></td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">No chronological audit records matched filter query.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.log_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {log.operator_name}
                      <span className="block text-[9px] font-semibold text-slate-400 font-mono mt-0.5">{log.employee_id}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getActionStyle(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-center text-slate-400 text-[10px]">
                      {log.ip}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/45 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalRecords} audit events tracked)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || loading}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || loading}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
