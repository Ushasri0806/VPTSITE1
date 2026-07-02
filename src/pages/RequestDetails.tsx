import React, { useEffect, useState, useRef } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { RequestItem } from "../types";
import { ArrowLeft, MessageSquare, Clock, Paperclip, Send, CheckCircle2, User, ChevronRight, FileText, AlertTriangle } from "lucide-react";

interface RequestDetailsProps {
  request: RequestItem;
  setActiveTab: (tab: string) => void;
}

export const RequestDetails: React.FC<RequestDetailsProps> = ({ request: initialRequest, setActiveTab }) => {
  const { user, addToast } = useApp();
  const [request, setRequest] = useState<RequestItem>(initialRequest);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const fetchUpdatedRequest = async () => {
    try {
      const res = await api.get(`/requests/${request.request_id}`);
      setRequest(res.data);
    } catch (err) {
      console.error("Failed to sync request detail thread", err);
    }
  };

  useEffect(() => {
    // Keep detail updated on mount
    fetchUpdatedRequest();
  }, []);

  // Scroll to bottom of comments
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [request.comments]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setPostingComment(true);
    try {
      await api.post(`/requests/${request.request_id}/comments`, {
        content: commentText.trim()
      });
      setCommentText("");
      addToast("success", "Comment Posted", "Your remark was appended to the request discussion log.");
      await fetchUpdatedRequest();
    } catch (err) {
      addToast("error", "Failed to Post Comment", "An error occurred while saving your comment.");
    } finally {
      setPostingComment(false);
    }
  };

  const handleDownloadAttachment = (e: React.MouseEvent, fileName: string) => {
    e.preventDefault();
    addToast("info", "Downloading Attachment", `Initiating download of attached file: ${fileName}`);
    // Simulate real file download in a modern way
    const link = document.createElement("a");
    link.href = "#";
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    setTimeout(() => {
      addToast("success", "Download Complete", `${fileName} has been compiled and saved.`);
      document.body.removeChild(link);
    }, 1200);
  };

  // Stepper helper
  const steps = ["Pending", "Assigned", "In Progress", "Approved", "Completed"];
  const getCurrentStepIndex = () => {
    const currentStatus = request.status;
    if (currentStatus === "Returned for Changes") return 0; // treat like pending
    if (currentStatus === "Rejected") return 4; // final
    return steps.indexOf(currentStatus);
  };

  const currentStepIdx = getCurrentStepIndex();

  const getStatusBadgeStyle = (s: string) => {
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

  const getPriorityBadgeStyle = (p: string) => {
    return {
      Low: "text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400",
      Medium: "text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
      High: "text-orange-700 bg-orange-50 dark:bg-orange-950/30 dark:text-orange-400",
      Urgent: "text-rose-700 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400"
    }[p] || "text-slate-500 bg-slate-100";
  };

  return (
    <div id="request-details-page" className="space-y-6">
      {/* Top action header */}
      <button
        onClick={() => setActiveTab(user?.role === "Admin" ? "request-management" : "my-requests")}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition cursor-pointer"
      >
        <ArrowLeft className="w-4.5 h-4.5" /> Back to Request Roster
      </button>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Timeline & Workflow State */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Progress Stepper Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Request Status Progression</h3>

            {request.status === "Rejected" ? (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl flex gap-3 text-xs text-rose-800 dark:text-rose-300">
                <Clock className="w-5 h-5 flex-shrink-0 text-rose-500" />
                <div>
                  <h4 className="font-bold">Request Rejected / Cancelled</h4>
                  <p className="mt-1 font-medium leading-relaxed">This requisition was declined by IT Administration or withdrawn by the request initiator.</p>
                </div>
              </div>
            ) : request.status === "Returned for Changes" ? (
              <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/40 rounded-xl flex gap-3 text-xs text-orange-800 dark:text-orange-300">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-orange-500" />
                <div>
                  <h4 className="font-bold">Returned for Changes</h4>
                  <p className="mt-1 font-medium leading-relaxed">Please check administrative remarks at the bottom. Re-submit revisions to reactive verification.</p>
                </div>
              </div>
            ) : (
              <div className="relative flex items-center justify-between">
                {steps.map((st, idx) => {
                  const isDone = idx < currentStepIdx;
                  const isActive = idx === currentStepIdx;
                  const isFuture = idx > currentStepIdx;

                  return (
                    <React.Fragment key={st}>
                      {/* Step Circle */}
                      <div className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                            isDone
                              ? "bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/10"
                              : isActive
                              ? "bg-blue-600 border-blue-600 text-white ring-4 ring-blue-500/20 shadow-md shadow-blue-500/15"
                              : "bg-white border-slate-200 text-slate-400 dark:bg-slate-900 dark:border-slate-800"
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                        </div>
                        <span
                          className={`text-[10px] mt-2 font-bold whitespace-nowrap hidden sm:block ${
                            isActive ? "text-blue-600 dark:text-blue-400" : isDone ? "text-emerald-600" : "text-slate-400"
                          }`}
                        >
                          {st}
                        </span>
                      </div>

                      {/* Connection bar */}
                      {idx < steps.length - 1 && (
                        <div className="flex-grow h-0.5 bg-slate-100 dark:bg-slate-800 mx-2 relative -mt-5 sm:-mt-0">
                          <div
                            className={`absolute inset-0 bg-blue-500 transition-all duration-500`}
                            style={{ width: isDone ? "100%" : "0%" }}
                          />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Detailed Thread Description */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-400 tracking-wider">
                    {request.request_id}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityBadgeStyle(request.priority)}`}>
                    {request.priority} Priority
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{request.subject}</h2>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-center ${getStatusBadgeStyle(request.status)}`}>
                {request.status}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Detail Description</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 p-4 rounded-xl whitespace-pre-wrap">
                {request.description}
              </p>
            </div>

            {/* Attachment block if exists */}
            {request.attachment && (
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Attached Assets</h4>
                <div className="flex items-center justify-between p-3.5 bg-blue-50/20 hover:bg-blue-50/45 dark:bg-blue-950/10 dark:hover:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl transition">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{request.attachment}</span>
                  </div>
                  <button
                    onClick={(e) => handleDownloadAttachment(e, request.attachment!)}
                    className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                  >
                    Download
                  </button>
                </div>
              </div>
            )}

            {/* Remarks block if exists */}
            {request.remarks && (
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Administrative Remarks / Resolutions</h4>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60 text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  <p>{request.remarks}</p>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Interactive Progress Timeline History */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-3">
              Workflow Activity Timeline
            </h3>
            <div className="space-y-4 pt-2 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
              {request.timeline.map((item, i) => (
                <div key={i} className="flex gap-4 relative">
                  <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center flex-shrink-0 font-bold text-xs border border-blue-100 dark:border-blue-900 relative z-10">
                    {i + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 border border-slate-100 dark:border-slate-800 rounded">
                        {item.status}
                      </span>
                      <span className="text-[10px] text-slate-400">by {item.updated_by}</span>
                      <span className="text-[9px] text-slate-400 font-mono">• {new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                    {item.notes && <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-1 leading-normal">{item.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Discussions & Comments Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col h-[600px] overflow-hidden">
          {/* Comments Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
            <MessageSquare className="w-4.5 h-4.5 text-blue-500" />
            <span className="font-bold text-sm text-slate-800 dark:text-slate-100">Discussion Feed</span>
            <span className="bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {request.comments.length}
            </span>
          </div>

          {/* Comments Thread list */}
          <div className="flex-grow p-4 overflow-y-auto space-y-3.5 bg-slate-50/30 dark:bg-slate-950/10">
            {request.comments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-4">
                <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-400">No active thread remarks yet.</p>
                <p className="text-[10px] text-slate-400 max-w-xs">Post a question or status clarification comment to start discussions.</p>
              </div>
            ) : (
              request.comments.map((c) => {
                const isAdminComment = c.author_role === "Admin";
                return (
                  <div key={c.comment_id} className={`flex flex-col space-y-1 ${isAdminComment ? "items-start" : "items-end"}`}>
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-semibold uppercase tracking-wider pl-1.5 pr-1.5">
                      <span>{c.author_name}</span>
                      <span className="font-mono text-slate-400">• {c.author_role}</span>
                    </div>
                    <div
                      className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed border ${
                        isAdminComment
                          ? "bg-blue-500 text-white border-blue-500 shadow-md shadow-blue-500/10 rounded-tl-none"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-100 dark:border-slate-700 rounded-tr-none"
                      }`}
                    >
                      {c.content}
                    </div>
                    <span className="text-[8px] text-slate-400 font-mono pr-1.5 pl-1.5">
                      {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={commentsEndRef} />
          </div>

          {/* Comment Form inputs */}
          <form onSubmit={handlePostComment} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              required
              disabled={postingComment}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Type your response remark here..."
              className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={postingComment || !commentText.trim()}
              className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl flex items-center justify-center flex-shrink-0 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
