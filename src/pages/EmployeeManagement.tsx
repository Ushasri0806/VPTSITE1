import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { User } from "../types";
import { Search, Filter, Plus, Edit2, RotateCcw, Ban, CheckCircle, FileDown, X, Eye, EyeOff, ShieldCheck } from "lucide-react";

export const EmployeeManagement: React.FC = () => {
  const { addToast, triggerRefresh, refreshData } = useApp();
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 8;

  // Add Modal State
  const [addOpen, setAddOpen] = useState(false);
  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<"Admin" | "Employee">("Employee");
  const [addDept, setAddDept] = useState("E-Office Engineering");
  const [addPhone, setAddPhone] = useState("");
  const [addPass, setAddPass] = useState("");
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addError, setAddError] = useState("");

  // Edit Modal State
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<"Admin" | "Employee">("Employee");
  const [editDept, setEditDept] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Reset Password State
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPass, setResetPass] = useState("");
  const [submittingReset, setSubmittingReset] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const offset = (page - 1) * limit;
        const res = await api.get("/employees", {
          params: { search, department, status, limit, offset }
        });
        setEmployees(res.data.users);
        setTotal(res.data.total);
      } catch (err) {
        console.error("Failed to fetch employee records", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, [search, department, status, page, triggerRefresh]);

  const handleExportCSV = () => {
    addToast("info", "Preparing Export", "Assembling directory database records...");
    window.location.href = "/api/export/employees";
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");

    if (!addName || !addEmail || !addPass) {
      setAddError("Please fill in all mandatory fields");
      return;
    }

    setSubmittingAdd(true);
    try {
      await api.post("/employees", {
        name: addName,
        email: addEmail,
        role: addRole,
        department: addDept,
        phone: addPhone,
        password: addPass
      });
      addToast("success", "Employee Registered", `Successfully created profile for ${addName}`);
      setAddOpen(false);
      // Reset Form
      setAddName("");
      setAddEmail("");
      setAddPass("");
      setAddPhone("");
      refreshData();
    } catch (err: any) {
      setAddError(err.response?.data?.error || "Error registers employee profile");
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleOpenEdit = (u: User) => {
    setEditUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditRole(u.role);
    setEditDept(u.department);
    setEditPhone(u.phone || "");
  };

  const handleEditEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setEditError("");

    setSubmittingEdit(true);
    try {
      await api.put(`/employees/${editUser.emp_id}`, {
        name: editName,
        email: editEmail,
        role: editRole,
        department: editDept,
        phone: editPhone
      });
      addToast("success", "Profile Updated", `Information saved for ${editName}`);
      setEditUser(null);
      refreshData();
    } catch (err: any) {
      setEditError(err.response?.data?.error || "Error saving edits");
    } finally {
      setSubmittingEdit(false);
    }
  };

  const toggleUserStatus = async (u: User) => {
    const targetStatus = u.status === "Active" ? "Inactive" : "Active";
    try {
      await api.put(`/employees/${u.emp_id}/status`, { status: targetStatus });
      addToast("success", "Status Toggled", `Marked ${u.name} as ${targetStatus}`);
      refreshData();
    } catch (err: any) {
      addToast("error", "Failed Status Change", err.response?.data?.error || "Error modifying status");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || !resetPass) return;

    setSubmittingReset(true);
    try {
      await api.put(`/employees/${resetTarget.emp_id}/reset-password`, {
        newPassword: resetPass
      });
      addToast("success", "Password Reset", `Password reset completed for ${resetTarget.name}`);
      setResetTarget(null);
      setResetPass("");
    } catch (err: any) {
      addToast("error", "Reset Failed", err.response?.data?.error || "Error resetting password");
    } finally {
      setSubmittingReset(false);
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div id="employee-management-page" className="space-y-6">
      {/* Header and Actions bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Employee Directory Administration</h2>
          <p className="text-xs text-slate-400">Complete user enrollment management, password controls, status locks, and CSV exports.</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 transition shadow-sm cursor-pointer"
          >
            <FileDown className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" /> Enrol Employee
          </button>
        </div>
      </div>

      {/* Filter and Query Deck */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search Name, Email, or ID..."
            className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={department}
          onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
          className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
        >
          <option value="">All Departments</option>
          <option value="IT Administration">IT Administration</option>
          <option value="E-Office Engineering">E-Office Engineering</option>
          <option value="Human Resources">Human Resources</option>
          <option value="Corporate Marketing">Corporate Marketing</option>
        </select>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none font-medium"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active State</option>
          <option value="Inactive">Deactivated State</option>
        </select>
      </div>

      {/* Roster Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Emp ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4 w-28 text-center">Security Role</th>
                <th className="py-3 px-4 w-28 text-center">Status</th>
                <th className="py-3 px-4 w-36 text-center">Action Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/3" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-12 mx-auto" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16 mx-auto" /></td>
                    <td className="py-3 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-24 mx-auto" /></td>
                  </tr>
                ))
              ) : (
                employees.map((emp) => (
                  <tr key={emp.emp_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 tracking-wider">{emp.emp_id}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{emp.name}</td>
                    <td className="py-3.5 px-4">{emp.email}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">{emp.department}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                        emp.role === "Admin"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}>
                        {emp.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                        emp.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400"
                          : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400"
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 dark:hover:text-blue-400 transition cursor-pointer"
                          title="Edit Profile"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setResetTarget(emp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 dark:hover:text-amber-400 transition cursor-pointer"
                          title="Reset Password"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleUserStatus(emp)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            emp.status === "Active"
                              ? "text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                              : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                          }`}
                          title={emp.status === "Active" ? "Deactivate User" : "Activate User"}
                        >
                          {emp.status === "Active" ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                      </div>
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
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} employees)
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

      {/* --- ADD EMPLOYEE MODAL --- */}
      {addOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Enrol New Employee Profile</h3>
              <button onClick={() => setAddOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="p-5 space-y-4">
              {addError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-700 dark:text-rose-400 font-medium">
                  {addError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Full Name <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Corporate Email <span className="text-rose-500">*</span></label>
                <input
                  type="email"
                  required
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  placeholder="name@vpa.com"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Workspace Role</label>
                  <select
                    value={addRole}
                    onChange={(e: any) => setAddRole(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Admin">Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Department</label>
                  <select
                    value={addDept}
                    onChange={(e) => setAddDept(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="E-Office Engineering">E-Office Engineering</option>
                    <option value="IT Administration">IT Administration</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Corporate Marketing">Corporate Marketing</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Phone</label>
                <input
                  type="text"
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Initial Password <span className="text-rose-500">*</span></label>
                <input
                  type="password"
                  required
                  value={addPass}
                  onChange={(e) => setAddPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={submittingAdd}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:bg-blue-400 cursor-pointer"
                >
                  {submittingAdd ? "Enrolling profile..." : "Enrol Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT EMPLOYEE MODAL --- */}
      {editUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Modify Employee Details ({editUser.emp_id})</h3>
              <button onClick={() => setEditUser(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditEmployee} className="p-5 space-y-4">
              {editError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-700 dark:text-rose-400 font-medium">
                  {editError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Security Role</label>
                  <select
                    value={editRole}
                    onChange={(e: any) => setEditRole(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Admin">Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Department</label>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="E-Office Engineering">E-Office Engineering</option>
                    <option value="IT Administration">IT Administration</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Corporate Marketing">Corporate Marketing</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Phone</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-medium"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:bg-blue-400 cursor-pointer"
                >
                  {submittingEdit ? "Saving updates..." : "Save Edits"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- RESET PASSWORD DIALOG --- */}
      {resetTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-xs font-mono text-amber-600 dark:text-amber-400 uppercase tracking-widest">Reset Passwords</h3>
              <button onClick={() => setResetTarget(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Set new administrative security credentials override for <strong>{resetTarget.name}</strong> ({resetTarget.emp_id}).
            </p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <input
                type="text"
                required
                value={resetPass}
                onChange={(e) => setResetPass(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs outline-none focus:border-blue-500 font-mono"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReset || !resetPass}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                >
                  {submittingReset ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
