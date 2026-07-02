import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { RequestItem } from "../types";
import { Search, Filter, RefreshCw, Eye, Settings, FileSpreadsheet, X, HelpCircle, CheckSquare, Clock } from "lucide-react";

interface RequestManagementProps {
  setActiveTab: (tab: string) => void;
  setSelectedRequest: (r: RequestItem | null) => void;
}

export const RequestManagement: React.FC<RequestManagementProps> = ({ setActiveTab, setSelectedRequest }) => {
  const { addToast, triggerRefresh, refreshData } = useApp();
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");

  // Pagination state
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 8;

  // Process Modal State
  const [processingReq, setProcessingReq] = useState<RequestItem | null>(null);
  const [statusAction, setStatusAction] = useState("Assign");
  const [remarks, setRemarks] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    const fetchAllRequests = async () => {
      try {
        setLoading(true);
        const offset = (page - 1) * limit;
        const res = await api.get("/requests", {
          params: {
            search: searchTerm,
            category,
            priority,
            status,
            limit,
            offset,
            isAdminView: true
          }
        });
        setRequests(res.data.requests);
        setTotal(res.data.total);
      } catch (err) {
        console.error("Failed to load request records", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllRequests();
  }, [searchTerm, category, priority, status, page, triggerRefresh]);

  const handleExportCSV = () => {
    addToast("info", "Preparing Export", "Assembling administrative requests ledger database...");
    window.location.href = "/api/export/requests";
  };

  const handleView = (req: RequestItem) => {
    setSelectedRequest(req);
    setActiveTab("request-details");
  };

  const handleOpenProcess = (req: RequestItem) => {
    setProcessingReq(req);
    // Set logical defaults based on current status
    if (req.status === "Pending") setStatusAction("Assign");
    else if (req.status === "Assigned") setStatusAction("In Progress");
    else if (req.status === "In Progress") setStatusAction("Approve");
    else setStatusAction("Complete");
    setRemarks("");
  };

  const handleProcessAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processingReq) return;

    setSubmittingAction(true);
    try {
      await api.put(`/requests/${processingReq.request_id}`, {
        statusAction,
        remarks: remarks.trim()
      });
      addToast("success", "Workflow Dispatched", `Successfully changed request state to "${statusAction}"`);
      setProcessingReq(null);
      refreshData();
    } catch (err: any) {
      addToast("error", "Action Failed", err.response?.data?.error || "Error dispatching workflow action");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setCategory("");
    setPriority("");
    setStatus("");
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  // Visual Styling Maps
  const getPriorityStyle = (p: string) => {
    return {
      Low: "text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400",
      Medium: "text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
      High: "text-orange-700 bg-orange-50 dark:bg-orange-950/30 dark:text-orange-400",
      Urgent: "text-rose-700 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400 font-bold"
    }[p] || "text-slate-500 bg-slate-100";
  };

  const getStatusStyle = (s: string) => {
    return {
      Pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40",
      Assigned: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40",
      "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/40",
      Approved: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/40",
      Rejected: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40",
      Completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40",
      "Returned for Changes": "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/40"
    }[s] || "bg-slate-50 text-slate-700 border-slate-200";
  };

  return (
    <div id="request-management-page" className="space-y-6">
      {/* Top Banner section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Company Support Workloads</h2>
          <p className="text-xs text-slate-400">Dispatch Pending requests, update progress states, coordinate resolution comments, or export excel records.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 transition shadow-sm cursor-pointer self-start sm:self-center"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export Ledger Excel
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Ledger Filters</span>
          <button onClick={handleClearFilters} className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer">
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              placeholder="Search Request ID, Subject, Name..."
              className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
          >
            <option value="">All Categories</option>
            <option value="Email Creation">Email Creation</option>
            <option value="Website Update">Website Update</option>
            <option value="Personal Details Update">Personal Details Update</option>
            <option value="E-Office Access">E-Office Access</option>
            <option value="ID Card Request">ID Card Request</option>
            <option value="Laptop Allocation">Laptop Allocation</option>
            <option value="Leave Request">Leave Request</option>
            <option value="Software Installation">Software Installation</option>
            <option value="Access Request">Access Request</option>
            <option value="Other Systems Support">Other Systems Support</option>
          </select>

          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Urgent">Urgent Priority</option>
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
            <option value="Returned for Changes">Returned for Changes</option>
          </select>
        </div>
      </div>

      {/* Main ledger table card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Request ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4 w-32">Category</th>
                <th className="py-3 px-4 w-28">Priority</th>
                <th className="py-3 px-4 w-36">Status</th>
                <th className="py-3 px-4 w-28">Assignee</th>
                <th className="py-3 px-4 w-28 text-center">Process</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-20" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-12" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-10 mx-auto" /></td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No active company support requisitions registered.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.request_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 tracking-wider">
                      {req.request_id}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {req.employee_name}
                      <span className="block text-[10px] text-slate-400 font-medium mt-0.5">{req.department}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate" title={req.subject}>
                      {req.subject}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded text-[10px] font-bold">
                        {req.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityStyle(req.priority)}`}>
                        {req.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">
                      {req.assignee_name || <span className="text-slate-400 font-normal">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleView(req)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 dark:hover:text-blue-400 transition cursor-pointer"
                          title="View Discussion Thread"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!["Completed", "Rejected"].includes(req.status) ? (
                          <button
                            onClick={() => handleOpenProcess(req)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 dark:hover:text-amber-400 transition cursor-pointer"
                            title="Process Status"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="w-8 h-1" /> // empty space block
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/45 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} requests found)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || loading}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* --- WORKFLOW PROCESS ACTIONS MODAL --- */}
      {processingReq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Process Requisition
                </span>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{processingReq.request_id}</h3>
              </div>
              <button onClick={() => setProcessingReq(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleProcessAction} className="p-5 space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Subject: <strong className="text-slate-700 dark:text-slate-200">{processingReq.subject}</strong> <br />
                Employee: <strong>{processingReq.employee_name}</strong> ({processingReq.department})
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Workflow Actions Dispatch</label>
                <select
                  value={statusAction}
                  onChange={(e) => setStatusAction(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {processingReq.status === "Pending" && (
                    <>
                      <option value="Assign">Assign Request to Me</option>
                      <option value="Reject">Decline Request (Reject)</option>
                    </>
                  )}
                  {processingReq.status === "Assigned" && (
                    <>
                      <option value="In Progress">Move to In-Progress</option>
                      <option value="Return for Changes">Return for Changes</option>
                      <option value="Reject">Decline Request (Reject)</option>
                    </>
                  )}
                  {processingReq.status === "In Progress" && (
                    <>
                      <option value="Approve">Approve Request</option>
                      <option value="Complete">Mark Resolved & Completed</option>
                      <option value="Return for Changes">Return for Changes</option>
                      <option value="Reject">Decline Request (Reject)</option>
                    </>
                  )}
                  {processingReq.status === "Approved" && (
                    <>
                      <option value="Complete">Mark Resolved & Completed</option>
                      <option value="Return for Changes">Return for Changes</option>
                    </>
                  )}
                  {processingReq.status === "Returned for Changes" && (
                    <>
                      <option value="Assign">Assign / Re-verify Request</option>
                      <option value="Reject">Decline Request (Reject)</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Resolution Notes / Explanations <span className="text-rose-500">*</span></label>
                <textarea
                  required
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Explain why this action is being performed, or define instructions..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setProcessingReq(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction || !remarks.trim()}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:bg-blue-400 cursor-pointer"
                >
                  {submittingAction ? "Dispatching..." : "Confirm Action"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
