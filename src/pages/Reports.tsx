import React, { useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { FileText, FileDown, Calendar, Search, Activity, HelpCircle, FileCheck, CheckCircle2 } from "lucide-react";

export const Reports: React.FC = () => {
  const { addToast } = useApp();
  const [reportType, setReportType] = useState("RequestSummary");
  const [startDate, setStartDate] = useState("2026-06-01");
  const [endDate, setEndDate] = useState("2026-06-30");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");

  const [generating, setGenerating] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setReportGenerated(false);

    // Simulate extensive report query compiling
    setTimeout(() => {
      setGenerating(false);
      setReportGenerated(true);
      addToast("success", "Report Generated", "Executive compiled records are ready to view and export.");
    }, 1500);
  };

  const handleExportPDF = () => {
    addToast("info", "Assembling PDF", "Compiling system vectors, audit schemas and signatures into standard PDF...");
    setTimeout(() => {
      window.location.href = `/api/export/pdf?type=${reportType}&start=${startDate}&end=${endDate}`;
      addToast("success", "PDF Exported", "Standard formatted document file downloaded.");
    }, 1000);
  };

  const handleExportCSV = () => {
    addToast("info", "Processing Spreadsheet", "Encoding data metrics to CSV rows...");
    window.location.href = `/api/export/requests?category=${category}&priority=${priority}`;
  };

  return (
    <div id="reports-and-exports-page" className="space-y-6">
      {/* Header Banner */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Executive Report Compilation</h2>
        <p className="text-xs text-slate-400">Generate executive data breakdowns. Compile audit timelines, workloads performance parameters, or export reports to PDF and CSV.</p>
      </div>

      {/* Configurations wrapper layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Parameter filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 h-fit space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-3">Report Schema Parameters</h3>

          <form onSubmit={handleGenerateReport} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Executive Report Catalog</label>
              <select
                value={reportType}
                onChange={(e) => { setReportType(e.target.value); setReportGenerated(false); }}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                <option value="RequestSummary">Global Request Summary Ledger</option>
                <option value="EmployeeWorkloads">Employee Workloads and Demands</option>
                <option value="CategoryFrequencies">Category Frequency Metrics</option>
                <option value="AuditLogs">Operational Audit History Logs</option>
              </select>
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setReportGenerated(false); }}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setReportGenerated(false); }}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Filter Category Demands</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setReportGenerated(false); }}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="Email Creation">Email Creation</option>
                <option value="Website Update">Website Update</option>
                <option value="E-Office Access">E-Office Access</option>
                <option value="ID Card Request">ID Card Request</option>
                <option value="Laptop Allocation">Laptop Allocation</option>
                <option value="Leave Request">Leave Request</option>
                <option value="Access Request">Access Request</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Workloads Urgencies</label>
              <select
                value={priority}
                onChange={(e) => { setPriority(e.target.value); setReportGenerated(false); }}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
            >
              {generating ? "Compiling Report Metrics..." : "Compile Data"}
            </button>
          </form>
        </div>

        {/* Right Col: Interactive compiled report preview card (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-6 flex flex-col justify-between min-h-[400px]">
          {generating ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-12 h-12 border-4 border-blue-600/35 border-t-blue-600 rounded-full animate-spin" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Processing Analytics Data</p>
              <p className="text-[10px] text-slate-400 max-w-xs">Reading requests files, matching departments, and resolving timelines log history...</p>
            </div>
          ) : reportGenerated ? (
            <div className="space-y-6 flex-grow flex flex-col justify-between">
              {/* Report Document Style */}
              <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-950/20 space-y-4">
                <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">EXECUTIVE DOCUMENT</span>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 mt-1">
                      {reportType === "RequestSummary" && "Global Requests Summary Report"}
                      {reportType === "EmployeeWorkloads" && "Employee Workload Assignments Ledger"}
                      {reportType === "CategoryFrequencies" && "Category Frequencies & Demand Matrix"}
                      {reportType === "AuditLogs" && "Chronological Operations Audit Log"}
                    </h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Visakhapatnam Port Authority Request Management System</p>
                  </div>
                  <div className="text-right text-[9px] text-slate-400 space-y-0.5 font-semibold">
                    <p>Compiled: {new Date().toLocaleDateString()}</p>
                    <p>Range: {startDate} to {endDate}</p>
                    <p>Format: Corporate PDF / CSV ready</p>
                  </div>
                </div>

                {/* Simulated table preview depending on reportType */}
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Document Records Preview (First 3 rows)</span>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse text-[10px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                          <th className="py-2 px-3">Column A</th>
                          <th className="py-2 px-3">Column B</th>
                          <th className="py-2 px-3">Column C</th>
                          <th className="py-2 px-3">Column D</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-600 dark:text-slate-400">
                        <tr>
                          <td className="py-2 px-3 font-mono font-bold">REQ-93821</td>
                          <td className="py-2 px-3">Laptop Allocation</td>
                          <td className="py-2 px-3 font-semibold text-rose-600">Urgent</td>
                          <td className="py-2 px-3 text-emerald-600">Completed</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-mono font-bold">REQ-10294</td>
                          <td className="py-2 px-3">Email Creation</td>
                          <td className="py-2 px-3">Medium</td>
                          <td className="py-2 px-3">Pending</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-mono font-bold">REQ-00293</td>
                          <td className="py-2 px-3">E-Office Access</td>
                          <td className="py-2 px-3 font-semibold text-orange-600">High</td>
                          <td className="py-2 px-3 text-blue-600">Assigned</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Action downlinks buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={handleExportPDF}
                  className="flex-grow sm:flex-grow-0 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <FileText className="w-4 h-4" /> Download Compiled PDF
                </button>
                <button
                  onClick={handleExportCSV}
                  className="flex-grow sm:flex-grow-0 px-5 py-2.5 bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <FileDown className="w-4 h-4" /> Export Spreadsheet (CSV)
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <FileCheck className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-400">No Compiled Document Loaded</p>
              <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
                Select your parameters in the left panel and click <strong>Compile Data</strong> to construct your corporate performance reports.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
