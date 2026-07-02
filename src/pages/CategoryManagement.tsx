import React, { useEffect, useState } from "react";
import { useApp } from "../components/AppContext";
import { api } from "../lib/api";
import { Category } from "../types";
import { Search, Plus, Edit2, Ban, CheckCircle, Trash2, X, HelpCircle, Archive, ShoppingBag } from "lucide-react";

export interface CategoryWithStats extends Category {
  requestCount?: number;
}

export const CategoryManagement: React.FC = () => {
  const { addToast, triggerRefresh, refreshData } = useApp();
  const [categories, setCategories] = useState<CategoryWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Create / Edit Category States
  const [editingCategory, setEditingCategory] = useState<CategoryWithStats | null>(null);
  const [catName, setCatName] = useState("");
  const [catCode, setCatCode] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catStatus, setCatStatus] = useState<"Active" | "Inactive">("Active");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Delete Category verification
  const [deleteTarget, setDeleteTarget] = useState<CategoryWithStats | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Failed to load request categories", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [triggerRefresh]);

  const handleSelectEdit = (cat: CategoryWithStats) => {
    setEditingCategory(cat);
    setCatName(cat.category_name);
    setCatCode(cat.category_code || "");
    setCatDesc(cat.description || "");
    setCatStatus(cat.status);
    setError("");
  };

  const handleClearEdit = () => {
    setEditingCategory(null);
    setCatName("");
    setCatCode("");
    setCatDesc("");
    setCatStatus("Active");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!catName.trim()) {
      setError("Category Name is mandatory");
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        // Edit Category
        await api.put(`/categories/${editingCategory.category_id}`, {
          category_name: catName,
          category_code: catCode,
          description: catDesc,
          status: catStatus
        });
        addToast("success", "Category Updated", `Successfully modified details for ${catName}`);
        handleClearEdit();
      } else {
        // Add Category
        await api.post("/categories", {
          category_name: catName,
          category_code: catCode,
          description: catDesc,
          status: catStatus
        });
        addToast("success", "Category Registered", `Successfully added new category ${catName}`);
        handleClearEdit();
      }
      refreshData();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to process category request");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleCategoryStatus = async (cat: CategoryWithStats) => {
    const nextStatus = cat.status === "Active" ? "Inactive" : "Active";
    try {
      await api.put(`/categories/${cat.category_id}/status`, { status: nextStatus });
      addToast("success", "Status Toggled", `Marked ${cat.category_name} as ${nextStatus}`);
      refreshData();
    } catch (err: any) {
      addToast("error", "Failed Status Toggle", err.response?.data?.error || "Error modifying status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await api.delete(`/categories/${deleteTarget.category_id}`);
      addToast("success", "Category Deleted", `Removed ${deleteTarget.category_name} from catalog register.`);
      setDeleteTarget(null);
      refreshData();
    } catch (err: any) {
      addToast("error", "Deletion Restricted", err.response?.data?.error || "Categories with outstanding requests cannot be deleted.");
      setDeleteTarget(null);
    }
  };

  // Filter categories on search term
  const filteredCategories = categories.filter((c) =>
    c.category_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.category_code && c.category_code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div id="category-management-page" className="space-y-6">
      {/* Introduction Banner */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Workflow Category Catalogue</h2>
        <p className="text-xs text-slate-400">Classify incoming employee requests. Add codes, descriptions, toggle catalog status, or delete items with zero assignments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Category ledger list (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Category names or codes..."
                className="w-full bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/45 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4 w-24">Catalog Code</th>
                    <th className="py-3 px-4">Category Name</th>
                    <th className="py-3 px-4">Description Detail</th>
                    <th className="py-3 px-4 w-28 text-center">Requests</th>
                    <th className="py-3 px-4 w-24 text-center">Status</th>
                    <th className="py-3 px-4 w-28 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {loading ? (
                    [1, 2, 3].map((i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-8 mx-auto" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-16 mx-auto" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-20 mx-auto" /></td>
                      </tr>
                    ))
                  ) : filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">No matching categories found in register.</td>
                    </tr>
                  ) : (
                    filteredCategories.map((cat) => (
                      <tr key={cat.category_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-400 tracking-wider">
                          {cat.category_code || "N/A"}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                          {cat.category_name}
                        </td>
                        <td className="py-3.5 px-4 font-normal text-slate-400 max-w-xs truncate" title={cat.description}>
                          {cat.description || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-slate-500">
                          {cat.requestCount ?? 0}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            cat.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400"
                              : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400"
                          }`}>
                            {cat.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleSelectEdit(cat)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 dark:hover:text-blue-400 transition cursor-pointer"
                              title="Edit Category Details"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => toggleCategoryStatus(cat)}
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                cat.status === "Active"
                                  ? "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                  : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                              }`}
                              title={cat.status === "Active" ? "Deactivate" : "Activate"}
                            >
                              {cat.status === "Active" ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => setDeleteTarget(cat)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition cursor-pointer"
                              title="Delete Category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side: Dual Mode form controller (1 col) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 md:p-6 h-fit space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {editingCategory ? "Edit Catalog Item" : "Create New Catalog Category"}
            </h3>
            {editingCategory && (
              <button
                onClick={handleClearEdit}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                Discard Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-700 dark:text-rose-400 font-medium">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Category Name <span className="text-rose-500">*</span></label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="E.g., Hardware Replacement"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 font-medium focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Catalogue Identifier Code</label>
              <input
                type="text"
                value={catCode}
                onChange={(e) => setCatCode(e.target.value.toUpperCase())}
                placeholder="E.g., HW-REPL"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Usage Description</label>
              <textarea
                rows={4}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Define request scope validation constraints..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 font-medium focus:border-blue-500 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Catalog Visibility State</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="cat_status"
                    checked={catStatus === "Active"}
                    onChange={() => setCatStatus("Active")}
                    className="accent-blue-600"
                  />
                  <span>Active Catalog</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="cat_status"
                    checked={catStatus === "Inactive"}
                    onChange={() => setCatStatus("Inactive")}
                    className="accent-blue-600"
                  />
                  <span>Inactive (Archive)</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
            >
              {submitting ? "Processing..." : editingCategory ? "Save Catalog Edits" : "Register Category"}
            </button>
          </form>
        </div>
      </div>

      {/* --- DELETE CATEGORY VERIFICATION DIALOG --- */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center text-rose-500 border border-rose-100 dark:border-rose-900 mx-auto">
              <Trash2 className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Delete Category</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Confirm removing category <strong>{deleteTarget.category_name}</strong> from Catalogue Register? This cannot be undone.
              </p>
            </div>
            <div className="flex gap-2.5 justify-center pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
