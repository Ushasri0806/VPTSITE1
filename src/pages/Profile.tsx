import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { UserSession } from "../types";
import { ShieldCheck, User, Key, Lock, Phone, Mail, Network, Clock, Laptop, Eye, EyeOff } from "lucide-react";

export const Profile: React.FC = () => {
  const { user, addToast, refreshData } = useApp();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // User session history
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  useEffect(() => {
    const fetchSessionHistory = async () => {
      try {
        setLoadingSessions(true);
        const res = await api.get("/sessions");
        // filter on client side just in case, but server does it for non-admins too
        const list = res.data.sessions.filter((s: any) => s.employee_id === user?.emp_id);
        setSessions(list);
      } catch (err) {
        console.error("Failed to fetch session audits", err);
      } finally {
        setLoadingSessions(false);
      }
    };
    if (user) {
      fetchSessionHistory();
    }
  }, [user]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill out all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    setUpdating(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword,
        newPassword
      });
      addToast("success", "Password Updated", "Your security password has been changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update password. Verify current password.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div id="profile-settings-page" className="space-y-6">
      {/* Grid wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Personal profile details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="w-20 h-20 bg-blue-600 text-white font-black text-3xl rounded-full flex items-center justify-center mx-auto shadow-md shadow-blue-500/10 mb-4">
              {user?.name[0]}
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{user?.name}</h3>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mt-1">
              {user?.role} ACCOUNT
            </span>
          </div>

          <div className="p-6 space-y-4">
            <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Corporate Profile Card</h4>

            <div className="flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold leading-none">Employee ID</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 font-mono">{user?.emp_id}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold leading-none">Email Address</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Network className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold leading-none">Office Department</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 font-semibold">{user?.department}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold leading-none">Contact Phone</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{user?.phone || "No phone added"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Change password */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Lock className="w-4.5 h-4.5 text-blue-500" /> Security Settings
            </h2>
            <p className="text-xs text-slate-400 mt-1">Manage passwords, credential strengths, and system encryptions.</p>
          </div>

          <form onSubmit={handleUpdatePassword} className="p-6 space-y-4">
            {error && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-700 dark:text-rose-400 font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-3 pr-10 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
                  >
                    {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">New Security Password</label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-3 pr-10 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
                  >
                    {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={updating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2 px-5 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
              >
                {updating ? "Updating secret passwords..." : "Update Security Credentials"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Session Audits Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <Clock className="w-4.5 h-4.5 text-blue-500" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Personal Login History</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Session ID</th>
                <th className="py-3 px-4">Login Time</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Device</th>
                <th className="py-3 px-4">Browser</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loadingSessions ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400 animate-pulse">Loading sessions history...</td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">No session history tracked on this device.</td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.session_id}>
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">{s.session_id}</td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-400">{new Date(s.login_time).toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono">{s.ip}</td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1.5 capitalize text-[11px]">
                        <Laptop className="w-3.5 h-3.5 text-slate-400" /> {s.device}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-500">{s.browser}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40"
                          : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                      }`}>
                        {s.status}
                      </span>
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
