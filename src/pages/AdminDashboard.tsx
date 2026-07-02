import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { DashboardStats } from "../types";
import { motion } from "motion/react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import {
  Users, ClipboardList, CheckCircle, Clock, AlertCircle, BarChart3, TrendingUp, Calendar, AlertTriangle, ShieldCheck
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [deptData, setDeptData] = useState<any[]>([]);
  const [catData, setCatData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Stats
        const statsRes = await api.get("/reports/statistics");
        setStats(statsRes.data);

        // Breakdowns
        const [deptRes, catRes, statRes, monthRes] = await Promise.all([
          api.get("/reports/by-department"),
          api.get("/reports/by-category"),
          api.get("/reports/by-status"),
          api.get("/reports/monthly")
        ]);

        setDeptData(deptRes.data);
        setCatData(catRes.data);
        setStatusData(statRes.data);
        setMonthlyData(monthRes.data);
      } catch (err) {
        console.error("Failed to load admin analytics statistics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const COLORS = ["#2563EB", "#10B981", "#6366F1", "#F59E0B", "#F43F5E", "#8B5CF6", "#EC4899", "#14B8A6"];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Registered Employees",
      count: stats?.totalEmployees || 0,
      subtext: `${stats?.activeEmployees || 0} active in directory`,
      color: "border-slate-200 dark:border-slate-800",
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50/50 dark:bg-blue-950/15",
      icon: <Users className="w-5 h-5" />
    },
    {
      title: "Total Filed Requests",
      count: stats?.totalRequests || 0,
      subtext: `${stats?.openRequests || 0} currently outstanding`,
      color: "border-slate-200 dark:border-slate-800",
      text: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50/50 dark:bg-indigo-950/15",
      icon: <ClipboardList className="w-5 h-5" />
    },
    {
      title: "Pending Dispatch",
      count: stats?.pendingRequests || 0,
      subtext: "Needs workflow assignment",
      color: "border-amber-200 dark:border-amber-900/60",
      text: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50/50 dark:bg-amber-950/15",
      icon: <Clock className="w-5 h-5" />
    },
    {
      title: "Today's Workload Volume",
      count: stats?.todayRequests || 0,
      subtext: `${stats?.monthlyRequests || 0} requests filed this month`,
      color: "border-emerald-200 dark:border-emerald-900/60",
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50/50 dark:bg-emerald-950/15",
      icon: <TrendingUp className="w-5 h-5" />
    }
  ];

  return (
    <div id="admin-dashboard-page" className="space-y-6">
      {/* Overview stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={card.title}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] p-6 flex items-center justify-between shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">
                {card.title}
              </span>
              <span className="text-3xl font-black text-slate-800 dark:text-slate-100 block">
                {card.count}
              </span>
              <span className="text-[10px] text-slate-400 font-medium block">
                {card.subtext}
              </span>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${card.bg} ${card.text}`}>
              {card.icon}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Row 2: Charts (Workload Volume Trends & Status Breakdowns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Monthly requests volume */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-blue-500" /> Workload Performance Trend
            </h3>
            <p className="text-xs text-slate-400 mt-2">Historical request volumes vs completed closures over recent months.</p>
          </div>

          <div className="h-64 my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94A3B8" />
                <YAxis tick={{ fontSize: 10 }} stroke="#94A3B8" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="submitted" name="Submitted Workloads" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Closed Resolutions" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Pie Donut */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
              Organization Work Statuses
            </h3>
            <p className="text-xs text-slate-400 mt-2">Active state division of system requisitions.</p>
          </div>

          <div className="h-44 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">{stats?.totalRequests || 0}</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Requests</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            {statusData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Department Demands & Categories Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department demand bar chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
              Department Demands
            </h3>
            <p className="text-xs text-slate-400 mt-2">Workload distributions mapped by office department branches.</p>
          </div>

          <div className="h-56 my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} layout="vertical" margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 10 }} stroke="#94A3B8" />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 9 }} width={120} stroke="#94A3B8" />
                <Tooltip />
                <Bar dataKey="value" name="Filed Request Count" fill="#6366F1" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown pie */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
              Category Demands
            </h3>
            <p className="text-xs text-slate-400 mt-2">Requisitions classified by technical catalog category items.</p>
          </div>

          <div className="h-56 my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={catData}
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  label={{ fontSize: 9, fill: "#94A3B8" }}
                  dataKey="value"
                >
                  {catData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
