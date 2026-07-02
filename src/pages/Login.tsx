import React, { useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { motion } from "motion/react";
import {
  ShieldCheck,
  UserCheck,
  Key,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Anchor,
  Ship,
  Waves,
} from "lucide-react";

export const Login: React.FC = () => {
  const { setUser, setToken, setSessionId, addToast } = useApp();
  const [roleMode, setRoleMode] = useState<"Employee" | "Admin">("Employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill out all credentials");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, sessionId, user } = response.data;

      if (roleMode === "Admin" && user.role !== "Admin") {
        setError("Unauthorized: This account does not possess administrator credentials.");
        setLoading(false);
        return;
      }
      if (roleMode === "Employee" && user.role === "Admin") {
        setError("Please select the 'System Administrator' tab to log in with this administrative account.");
        setLoading(false);
        return;
      }

      setToken(token);
      setSessionId(sessionId);
      setUser(user);
      addToast("success", "Authentication Successful", `Welcome back, ${user.name}!`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Invalid username or password credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    addToast("info", "Password Reset Triggered", "A password reset request notification has been sent to IT Administration.");
  };

  const autofillUser = (role: "Employee" | "Admin") => {
    if (role === "Admin") {
      setEmail("admin@vpa.com");
      setPassword("admin123");
    } else {
      setEmail("employee@vpa.com");
      setPassword("emp123");
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col lg:flex-row overflow-hidden relative">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-3xl" />
      </div>

      {/* LEFT: Video panel (desktop only) */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex relative w-1/2 xl:w-3/5 flex-col justify-between p-10 overflow-hidden"
      >
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay loop muted playsInline
          poster="https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1600&q=80"
        >
          <source src="https://cdn.coverr.co/videos/coverr-cargo-ship-at-the-port-4629/1080p.mp4" type="video/mp4" />
          <source src="https://cdn.coverr.co/videos/coverr-container-ship-loading-and-unloading-cargo-4632/1080p.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-slate-950/60 to-blue-950/80" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
            <Anchor className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-cyan-200/80 font-semibold">Government of India</p>
            <p className="text-sm font-bold text-white">Ministry of Ports, Shipping & Waterways</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold tracking-wider text-cyan-200">
            <Waves className="w-3.5 h-3.5" /> EAST COAST · SINCE 1933
          </div>
          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight">
            Visakhapatnam<br />
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">Port Authority</span>
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            India's premier deep-water port on the eastern coast — handling over 70 million tonnes of cargo annually.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div><p className="text-2xl font-bold text-white">70M+</p><p className="text-xs text-slate-400 uppercase tracking-wider">Tonnes / Year</p></div>
            <div><p className="text-2xl font-bold text-white">24</p><p className="text-xs text-slate-400 uppercase tracking-wider">Berths</p></div>
            <div><p className="text-2xl font-bold text-white">90+</p><p className="text-xs text-slate-400 uppercase tracking-wider">Years</p></div>
          </div>
        </div>

        <div className="absolute top-1/2 right-10 -translate-y-1/2 opacity-10">
          <Ship className="w-64 h-64 text-white" />
        </div>
      </motion.div>

      {/* RIGHT: Login form */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-6 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden"
        >
          <div className="px-8 pt-8 pb-6 text-center border-b border-slate-800/60">
            
            <h2 className="text-lg font-black tracking-wide text-white uppercase">Visakhapatnam Port Authority</h2>
            <p className="mt-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
              Internal Request Management & Core Administration Suite
            </p>
          </div>

          <div className="px-8 pt-6">
            <div className="flex gap-2 p-1.5 bg-slate-800/60 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => { setRoleMode("Employee"); setError(""); setEmail(""); setPassword(""); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  roleMode === "Employee"
                    ? "bg-blue-600/20 text-blue-300 shadow-sm border border-blue-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserCheck className="w-4 h-4" /> Employee Workspace
              </button>
              <button
                type="button"
                onClick={() => { setRoleMode("Admin"); setError(""); setEmail(""); setPassword(""); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  roleMode === "Admin"
                    ? "bg-blue-600/20 text-blue-300 shadow-sm border border-blue-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <ShieldCheck className="w-4 h-4" /> System Administrator
              </button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="px-8 py-6 space-y-4">
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Demo Autofill</span>
              <button
                type="button"
                onClick={() => autofillUser(roleMode)}
                className="text-[10px] bg-blue-600 text-white px-2.5 py-1 rounded-md font-bold hover:bg-blue-700 transition"
              >
                Fill Credentials
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold tracking-wider uppercase text-slate-300">
                {roleMode === "Employee" ? "Corporate Email" : "Administrator Email"}
              </label>
              <div className="relative mt-2">
                <Mail className="absolute inset-y-0 left-3.5 my-auto w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={roleMode === "Employee" ? "employee@vpa.com" : "admin@vpa.com"}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold tracking-wider uppercase text-slate-300">Password</label>
                <button type="button" onClick={handleForgotPassword} className="text-[11px] font-semibold text-blue-400 hover:text-blue-300">
                  Forgot Password?
                </button>
              </div>
              <div className="relative mt-2">
                <Key className="absolute inset-y-0 left-3.5 my-auto w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-blue-600 bg-slate-800 border-slate-700 rounded focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-xs text-slate-400 font-medium">Remember my workstation credentials</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm font-bold tracking-wider uppercase shadow-lg shadow-blue-600/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Authenticating session..." : `Sign in as ${roleMode}`}
            </button>

            <p className="pt-2 text-center text-[10px] text-slate-500 tracking-wider">
              © {new Date().getFullYear()} Visakhapatnam Port Authority · Secured Intranet Portal
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
};