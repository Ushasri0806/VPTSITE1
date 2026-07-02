import React, { useState, useEffect } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { Category } from "../types";
import { motion } from "motion/react";
import { Upload, File, AlertTriangle, CheckCircle2, ChevronRight, HelpCircle } from "lucide-react";

export const SubmitRequest: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { addToast, refreshData } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Urgent">("Medium");

  // File Upload States
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Form Processing States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories?activeOnly=true");
        setCategories(res.data);
        if (res.data.length > 0) {
          setCategory(res.data[0].category_name);
        }
      } catch (err) {
        console.error("Failed to load request categories", err);
      }
    };
    fetchCategories();
  }, []);

  // Character Limit Settings
  const SUBJECT_LIMIT = 200;
  const DESC_LIMIT = 2000;

  // Drag and Drop Handling
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setUploadSuccess(true);
      addToast("success", "Attachment Mounted", `${droppedFile.name} loaded successfully.`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setUploadSuccess(true);
      addToast("success", "Attachment Mounted", `${selectedFile.name} loaded successfully.`);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!category || !subject.trim() || !description.trim() || !priority) {
      setError("Please fill out all mandatory fields");
      return;
    }

    if (subject.length > SUBJECT_LIMIT) {
      setError(`Subject exceeds limit of ${SUBJECT_LIMIT} characters`);
      return;
    }

    if (description.length > DESC_LIMIT) {
      setError(`Description exceeds limit of ${DESC_LIMIT} characters`);
      return;
    }

    setLoading(true);

    try {
      // Simulate file reading/base64 attachment
      let attachmentName = undefined;
      let attachmentData = undefined;

      if (file) {
        attachmentName = file.name;
        attachmentData = "mock-base64-payload"; // simulated upload payload
      }

      await api.post("/requests", {
        category,
        subject,
        description,
        priority,
        attachmentName,
        attachmentData
      });

      setSuccess(true);
      addToast("success", "Request Lodged", "Your support request has been registered in the system.");
      refreshData();

      // Clear Form
      setSubject("");
      setDescription("");
      setFile(null);
      setUploadSuccess(false);

    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to submit request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = {
    Low: "border-slate-200 text-slate-700 bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:bg-slate-950/20 active:bg-slate-100",
    Medium: "border-amber-200 text-amber-700 bg-amber-50 dark:border-amber-900/40 dark:text-amber-400 dark:bg-amber-950/20 active:bg-amber-100",
    High: "border-orange-200 text-orange-700 bg-orange-50 dark:border-orange-900/40 dark:text-orange-400 dark:bg-orange-950/20 active:bg-orange-100",
    Urgent: "border-rose-200 text-rose-700 bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:bg-rose-950/20 active:bg-rose-100 ring-2 ring-rose-500/20 animate-pulse"
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm p-8 space-y-6">
        <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/30 rounded-full flex items-center justify-center mx-auto text-emerald-500 border border-emerald-100 dark:border-emerald-900/30">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Request Registered Successfully</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Your request has been saved in our cloud server and queued for administrative dispatch. You can track workflow progression, comments, and action history under the tracking thread.
          </p>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => setSuccess(false)}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Submit Another Requisition
          </button>
          <button
            onClick={() => setActiveTab("my-requests")}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-md shadow-blue-500/15 transition cursor-pointer flex items-center justify-center gap-1"
          >
            Go to My Requests <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[16px] shadow-sm overflow-hidden">
      {/* Title block */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Raise Support Requisition</h2>
          <p className="text-xs text-slate-400 mt-1">Submit your request with precise descriptions and priority metrics.</p>
        </div>
        <div className="p-1.5 rounded-lg text-slate-400 bg-slate-100 dark:bg-slate-800 cursor-help" title="Read submit guidelines">
          <HelpCircle className="w-4.5 h-4.5" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl flex gap-3 text-xs text-rose-700 dark:text-rose-400 font-medium leading-normal">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Row 1: Category & Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Request Category <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 font-medium focus:border-blue-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Priority Urgency <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["Low", "Medium", "High", "Urgent"] as const).map((p) => {
                const isSelected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2.5 rounded-xl text-center text-xs font-bold transition-all border cursor-pointer ${
                      isSelected
                        ? p === "Low"
                          ? "bg-slate-100 text-slate-800 border-slate-400 dark:bg-slate-800 dark:text-slate-200"
                          : p === "Medium"
                          ? "bg-amber-100 text-amber-800 border-amber-400 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900"
                          : p === "High"
                          ? "bg-orange-100 text-orange-800 border-orange-400 dark:bg-orange-950/50 dark:text-orange-400 dark:border-orange-900"
                          : "bg-rose-100 text-rose-800 border-rose-400 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-900"
                        : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-900/60 dark:text-slate-500 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Subject */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Subject Header <span className="text-rose-500">*</span>
            </label>
            <span className="text-[10px] text-slate-400 font-mono">
              {subject.length}/{SUBJECT_LIMIT}
            </span>
          </div>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value.slice(0, SUBJECT_LIMIT))}
            placeholder="E.g., MacBook replacement battery swollen, Laptop request, access to portal"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 font-medium focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Row 3: Description */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Detail Description <span className="text-rose-500">*</span>
            </label>
            <span className="text-[10px] text-slate-400 font-mono">
              {description.length}/{DESC_LIMIT}
            </span>
          </div>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value.slice(0, DESC_LIMIT))}
            placeholder="Elaborate on hardware codes, folder paths, authorization codes, systems etc."
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 font-medium focus:border-blue-500 focus:outline-none resize-none leading-relaxed"
          />
        </div>

        {/* Row 4: Drag and Drop File Attachment Upload */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Supporting Documentation (Attachment)
          </label>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`w-full border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
              dragActive
                ? "border-blue-500 bg-blue-50/30 dark:bg-blue-950/10"
                : uploadSuccess
                ? "border-emerald-300 bg-emerald-50/10 dark:border-emerald-900/30"
                : "border-slate-200 hover:border-slate-300 dark:border-slate-800/80 hover:dark:border-slate-700"
            }`}
          >
            {file ? (
              <div className="flex items-center justify-between max-w-sm mx-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <File className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                    <p className="text-[9px] text-slate-400 font-mono mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="text-[10px] text-rose-600 dark:text-rose-400 font-bold hover:underline px-2 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    <span>Choose a file</span>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                    />
                  </label>
                  <span className="text-xs text-slate-400 font-medium"> or drag & drop it here</span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Supports PDF, Word, JPEG, PNG, ZIP (Max 10MB)</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("employee-dashboard")}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Cancel Requisition
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition disabled:bg-blue-400 cursor-pointer text-xs flex items-center justify-center"
          >
            {loading ? "Lodging requisition details..." : "File Request"}
          </button>
        </div>
      </form>
    </div>
  );
};
