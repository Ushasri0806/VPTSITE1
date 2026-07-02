import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { RequestItem } from "../types";
import { motion } from "motion/react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import {
  FileText, CheckCircle, AlertCircle, Clock, PlusCircle, ArrowRight, Activity, Calendar
} from "lucide-react";

interface EmployeeDashboardStats {
  total: number;
  open: number;
  approved: number;
  rejected: number;
  completed: number;
}

export const EmployeeDashboard: React.FC<{ setActiveTab: (tab: string) => void; setSelectedRequest: (r: RequestItem | null) => void }> = ({
  setActiveTab,
  setSelectedRequest
}) => {
  const { user } = useApp();
  const [stats, setStats] = useState<EmployeeDashboardStats>({ total: 0, open: 0, approved: 0, rejected: 0, completed: 0 });
  const [recentRequests, setRecentRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Statistics
        const statsRes = await api.get("/reports/statistics");
        setStats({
          total: statsRes.data.totalRequests,
          open: statsRes.data.openRequests,
          approved: statsRes.data.approvedRequests,
          rejected: statsRes.data.rejectedRequests,
          completed: statsRes.data.completedRequests
        });

        // Recent Requests
        const reqsRes = await api.get("/requests?limit=4&sortBy=created_date&sortOrder=desc");
        setRecentRequests(reqsRes.data.requests);
      } catch (err) {
        console.error("Failed to load employee overview stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Active Open Requests",
      count: stats.open,
      color: "border-blue-200 dark:border-blue-900",
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50/50 dark:bg-blue-950/15",
      icon: <Clock className="w-5 h-5" />
    },
    {
      title: "Completed",
      count: stats.completed,
      color: "border-emerald-200 dark:border-emerald-900",
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50/50 dark:bg-emerald-950/15",
      icon: <CheckCircle className="w-5 h-5" />
    },
    {
      title: "Approved / Scheduled",
      count: stats.approved,
      color: "border-indigo-200 dark:border-indigo-900",
      text: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50/50 dark:bg-indigo-950/15",
      icon: <Calendar className="w-5 h-5" />
    },
    {
      title: "Declined",
      count: stats.rejected,
      color: "border-rose-200 dark:border-rose-900",
      text: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-50/50 dark:bg-rose-950/15",
      icon: <AlertCircle className="w-5 h-5" />
    }
  ];

  // Recharts Chart Data
  const chartData = [
    { name: "Active", value: stats.open, color: "#2563EB" },
    { name: "Approved", value: stats.approved, color: "#6366F1" },
    { name: "Completed", value: stats.completed, color: "#10B981" },
    { name: "Declined", value: stats.rejected, color: "#F43F5E" }
  ].filter((d) => d.value > 0);

  // If empty mock chart data to avoid blank chart
  const hasData = chartData.length > 0;
  const displayChartData = hasData ? chartData : [{ name: "No Requests Created Yet", value: 1, color: "#94A3B8" }];

  const handleViewDetails = (req: RequestItem) => {
    setSelectedRequest(req);
    setActiveTab("request-details");
  };

  return (
    <div id="employee-dashboard-page" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-6 md:p-8 shadow-md shadow-blue-500/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">
            Welcome Back, {user?.name}
          </h1>
          <p className="text-xs text-blue-100 font-medium mt-1.5 leading-relaxed max-w-xl">
            You are currently working under the <strong className="text-white underline">{user?.department}</strong>.
            Review outstanding request assignments, modify pending items, or register a new requisition below.
          </p>
        </div>
        <button
          onClick={() => setActiveTab("submit-request")}
          className="bg-white hover:bg-slate-50 text-blue-600 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all flex-shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" /> Create New Request
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : (
        /* Stat Cards Deck */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((card, i) => (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={card.title}
              className="p-6 rounded-[16px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-sm hover:shadow-md transition-all"
            >
              <div className="space-y-2">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
                  {card.title}
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {card.count}
                </span>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${card.bg} ${card.text}`}>
                {card.icon}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Recent Requests List */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-blue-600" /> Recent Requests & Actions
            </h3>
            <button
              onClick={() => setActiveTab("my-requests")}
              className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 font-semibold flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800/50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentRequests.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800/40 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-400">No requests submitted yet.</p>
              <button
                onClick={() => setActiveTab("submit-request")}
                className="text-xs text-blue-600 dark:text-blue-400 font-bold underline"
              >
                Submit your first request
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((req) => {
                const badgeConfig = {
                  Pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40",
                  Assigned: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40",
                  "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/40",
                  Approved: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/40",
                  Rejected: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40",
                  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40",
                  "Returned for Changes": "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/40"
                }[req.status];

                return (
                  <div
                    key={req.request_id}
                    onClick={() => handleViewDetails(req)}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50 hover:bg-slate-100/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-slate-800/60 transition cursor-pointer gap-2"
                  >
                    <div className="space-y-1 overflow-hidden pr-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-400 font-bold tracking-wider">{req.request_id}</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs">{req.subject}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400">
                        <span className="font-medium bg-slate-200/50 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400">{req.category}</span>
                        <span>•</span>
                        <span>{new Date(req.created_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeConfig}`}>
                        {req.status}
                      </span>
                      <ChevronRightIcon />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Visual Analytics Pie Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
              Request Status Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-normal">
              Status overview breakdown of overall requisitions.
            </p>
          </div>

          <div className="h-48 my-4 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {displayChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            {hasData && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-slate-800 dark:text-slate-100">{stats.total}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total</span>
              </div>
            )}
          </div>

          {hasData ? (
            <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-[10px] text-slate-400 font-medium">Create a request to generate a distribution.</div>
          )}
        </div>
      </div>
    </div>
  );
};

const ChevronRightIcon = () => (
  <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);
