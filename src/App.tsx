import React, { useState, useEffect } from "react";
import { useApp, AppProvider } from "./components/AppContext";
import { startIdleTracker } from "./lib/api";
import { Login } from "./pages/Login";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";
import { ToastContainer } from "./components/ToastContainer";
import { EmployeeDashboard } from "./pages/EmployeeDashboard";
import { SubmitRequest } from "./pages/SubmitRequest";
import { MyRequests } from "./pages/MyRequests";
import { RequestDetails } from "./pages/RequestDetails";
import { Profile } from "./pages/Profile";
import { AdminDashboard } from "./pages/AdminDashboard";
import { EmployeeManagement } from "./pages/EmployeeManagement";
import { CategoryManagement } from "./pages/CategoryManagement";
import { RequestManagement } from "./pages/RequestManagement";
import { Reports } from "./pages/Reports";
import { AuditLogs } from "./pages/AuditLogs";
import { SessionManagement } from "./pages/SessionManagement";
import { motion, AnimatePresence } from "motion/react";
import { RequestItem } from "./types";

function AppContent() {
  const { user, token, setToken, setUser, setSessionId, addToast } = useApp();
  const [activeTab, setActiveTab] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);

  // Set default tabs based on authenticated role
  useEffect(() => {
    if (user) {
      setActiveTab(user.role === "Admin" ? "admin-dashboard" : "employee-dashboard");
    } else {
      setActiveTab("");
    }
  }, [user]);

  const handleLogout = () => {
    setToken(null);
    setSessionId(null);
    setUser(null);
    addToast("info", "Logged Out", "You have signed out from your workstation session.");
  };

  // Idle session countdown tracker
  useEffect(() => {
    if (token && user) {
      const cleanUpTracker = startIdleTracker(() => {
        handleLogout();
        addToast("warning", "Idle Session Terminated", "You have been logged out due to inactivity.");
      });
      return cleanUpTracker;
    }
  }, [token, user]);

  if (!token || !user) {
    return (
      <>
        <Login />
        <ToastContainer />
      </>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case "admin-dashboard":
        return <AdminDashboard />;
      case "request-management":
        return <RequestManagement setActiveTab={setActiveTab} setSelectedRequest={setSelectedRequest} />;
      case "employee-management":
        return <EmployeeManagement />;
      case "category-management":
        return <CategoryManagement />;
      case "reports":
        return <Reports />;
      case "audit-logs":
        return <AuditLogs />;
      case "session-management":
        return <SessionManagement />;
      case "employee-dashboard":
        return <EmployeeDashboard setActiveTab={setActiveTab} setSelectedRequest={setSelectedRequest} />;
      case "submit-request":
        return <SubmitRequest setActiveTab={setActiveTab} />;
      case "my-requests":
        return <MyRequests setActiveTab={setActiveTab} setSelectedRequest={setSelectedRequest} />;
      case "request-details":
        return selectedRequest ? (
          <RequestDetails request={selectedRequest} setActiveTab={setActiveTab} />
        ) : (
          <div className="text-center py-12 text-slate-400">No request selected.</div>
        );
      case "profile":
        return <Profile />;
      default:
        return (
          <div className="text-center py-12 text-slate-400 font-bold uppercase tracking-wider text-xs">
            View is current being synchronized.
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 flex transition-colors duration-300">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        onLogout={handleLogout}
      />

      {/* Main app panel */}
      <div
        className="flex-grow flex flex-col min-h-screen transition-all duration-300"
        style={{ paddingLeft: sidebarCollapsed ? "80px" : "260px" }}
      >
        <TopNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          onLogout={handleLogout}
        />

        {/* Scrollable View area */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
