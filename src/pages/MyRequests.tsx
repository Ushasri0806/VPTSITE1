import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { RequestItem } from "../types";
import { Search, Filter, RefreshCw, Eye, Edit2, Trash2, X, AlertTriangle } from "lucide-react";

interface MyRequestsProps {
  setActiveTab: (tab: string) => void;
  setSelectedRequest: (r: RequestItem | null) => void;
}

export const MyRequests: React.FC<MyRequestsProps> = ({ setActiveTab, setSelectedRequest }) => {
  const { addToast, triggerRefresh, refreshData } = useApp();
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("created_date");
  const [sortOrder, setSortOrder] = useState("desc");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const itemsPerPage = 8;

  // Edit / Cancel state handles
  const [editingRequest, setEditingRequest] = useState<RequestItem | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPriority, setEditPriority] = useState<any>("Medium");
  const [editCategory, setEditCategory] = useState("");
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<RequestItem | null>(null);
  const [submittingCancel, setSubmittingCancel] = useState(false);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const offset = (currentPage - 1) * itemsPerPage;
        const res = await api.get("/requests", {
          params: {
            search: searchTerm,
            category,
            priority,
            status,
            sortBy,
            sortOrder,
            limit: itemsPerPage,
            offset
          }
        });
        setRequests(res.data.requests);
        setTotalRecords(res.data.total);
      } catch (err) {
        console.error("Failed to load employee requests", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [searchTerm, category, priority, status, sortBy, sortOrder, currentPage, triggerRefresh]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setCategory("");
    setPriority("");
    setStatus("");
    setSortBy("created_date");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  const handleView = (req: RequestItem) => {
    setSelectedRequest(req);
    setActiveTab("request-details");
  };

  const handleOpenEdit = (req: RequestItem) => {
    setEditingRequest(req);
    setEditSubject(req.subject);
    setEditDesc(req.description);
    setEditPriority(req.priority);
    setEditCategory(req.category);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;

    setSubmittingEdit(true);
    try {
      await api.put(`/requests/${editingRequest.request_id}`, {
        subject: editSubject,
        description: editDesc,
        priority: editPriority,
        category: editCategory
      });
      addToast("success", "Request Updated", `Revisions submitted for ${editingRequest.request_id}`);
      setEditingRequest(null);
      refreshData();
    } catch (err: any) {
      addToast("error", "Failed to Update", err.response?.data?.error || "Error updating request content");
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleOpenCancel = (req: RequestItem) => {
    setCancelTarget(req);
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;

    setSubmittingCancel(true);
    try {
      await api.put(`/requests/${cancelTarget.request_id}`, {
        statusAction: "Cancel"
      });
      addToast("success", "Request Cancelled", `${cancelTarget.request_id} has been marked as cancelled.`);
      setCancelTarget(null);
      refreshData();
    } catch (err: any) {
      addToast("error", "Cancellation Failed", err.response?.data?.error || "Error cancelling request");
    } finally {
      setSubmittingCancel(false);
    }
  };

  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Status visual configurations
  const getStatusStyle = (s: string) => {
    return {
      Pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40",
      Assigned: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40",
      "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/40",
      Approved: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/40",
      Rejected: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40",
      Completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40",
      "Returned for Changes": "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/40"
    }[s] || "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-400";
  };

  const getPriorityStyle = (p: string) => {
    return {
      Low: "text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400",
      Medium: "text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
      High: "text-orange-700 bg-orange-50 dark:bg-orange-950/30 dark:text-orange-400",
      Urgent: "text-rose-700 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400 font-bold"
    }[p] || "text-slate-500 bg-slate-100";
  };

  return (
    <div id="my-requests-page" className="space-y-6">
      {/* Search & Filter Header Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Filter Ledger Records</h2>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={handleClearFilters}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              onClick={refreshData}
              className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-slate-600 transition"
              title="Refresh ledger"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Keyword Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search Subject or ID..."
              className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Category Selector */}
          <div className="relative">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setCurrentPage(1);
              }}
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
          </div>

          {/* Priority selector */}
          <div className="relative">
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
              <option value="Urgent">Urgent Priority</option>
            </select>
          </div>

          {/* Status selector */}
          <div className="relative">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setCurrentPage(1);
              }}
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
      </div>

      {/* Main Table Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Request ID</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4 w-40">Category</th>
                <th className="py-3 px-4 w-28">Priority</th>
                <th className="py-3 px-4 w-40">Status</th>
                <th className="py-3 px-4 w-32">Date Filed</th>
                <th className="py-3 px-4 w-28 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-24" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-12 mx-auto" /></td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-slate-400">
                    No matching requests found under this user account ledger.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.request_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400 tracking-wider">
                      {req.request_id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs">
                      {req.subject}
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded text-[10px] font-bold">
                        {req.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityStyle(req.priority)}`}>
                        {req.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-400">
                      {new Date(req.created_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleView(req)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 dark:hover:text-blue-400 transition cursor-pointer"
                          title="View Request Discussion Thread"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {["Pending", "Returned for Changes"].includes(req.status) ? (
                          <>
                            <button
                              onClick={() => handleOpenEdit(req)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 dark:hover:text-amber-400 transition cursor-pointer"
                              title="Edit pending request"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenCancel(req)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition cursor-pointer"
                              title="Cancel Request"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <div className="w-16 h-1" /> // empty space block
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/45 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalRecords} items)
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

      {/* --- MODAL 1: EDIT MODAL --- */}
      {editingRequest && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <span className="font-bold text-xs font-mono text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                Edit Request {editingRequest.request_id}
              </span>
              <button onClick={() => setEditingRequest(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Subject Line</label>
                <input
                  type="text"
                  required
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Description Detail</label>
                <textarea
                  required
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Email Creation">Email Creation</option>
                    <option value="Website Update">Website Update</option>
                    <option value="Personal Details Update">Personal Details Update</option>
                    <option value="E-Office Access">E-Office Access</option>
                    <option value="ID Card Request">ID Card Request</option>
                    <option value="Laptop Allocation">Laptop Allocation</option>
                    <option value="Leave Request">Leave Request</option>
                    <option value="Software Installation">Software Installation</option>
                    <option value="Access Request">Access Request</option>
                    <option value="Other Systems Support">Other Support</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:bg-blue-400 cursor-pointer"
                >
                  {submittingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: CANCEL CONFIRMATION MODAL --- */}
      {cancelTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center text-rose-500 border border-rose-100 dark:border-rose-900 mx-auto">
              <AlertTriangle className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Cancel Request Confirmation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you absolutely sure you want to cancel request <strong>{cancelTarget.request_id}</strong>? This will permanently withdraw the request from administrative workflow.
              </p>
            </div>
            <div className="flex gap-2.5 justify-center pt-2">
              <button
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                No, Keep Active
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={submittingCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:bg-rose-400 cursor-pointer"
              >
                {submittingCancel ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
