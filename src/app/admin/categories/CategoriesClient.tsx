"use client";
import { useState } from "react";
import { Plus, Pencil, Trash2, Trees, Search, X, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  nameVi: string;
  nameEn: string | null;
  nameSci: string | null;
  flowerSeason: string | null;
  flowerColor: string | null;
  growthRate: string | null;
  ecology: string | null;
  fengShui: string | null;
  imageUrl: string | null;
  _count: { trees: number };
}

const EMPTY: Omit<Category, "id" | "_count"> = {
  nameVi: "", nameEn: "", nameSci: "", flowerSeason: "",
  flowerColor: "", growthRate: "", ecology: "", fengShui: "", imageUrl: "",
};

export function CategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<null | "add" | "edit">(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = categories.filter(
    (c) =>
      c.nameVi.toLowerCase().includes(search.toLowerCase()) ||
      (c.nameEn ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (c.nameSci ?? "").toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() {
    setForm(EMPTY);
    setEditing(null);
    setError("");
    setModal("add");
  }

  function openEdit(cat: Category) {
    setForm({
      nameVi: cat.nameVi, nameEn: cat.nameEn ?? "", nameSci: cat.nameSci ?? "",
      flowerSeason: cat.flowerSeason ?? "", flowerColor: cat.flowerColor ?? "",
      growthRate: cat.growthRate ?? "", ecology: cat.ecology ?? "",
      fengShui: cat.fengShui ?? "", imageUrl: cat.imageUrl ?? "",
    });
    setEditing(cat);
    setError("");
    setModal("edit");
  }

  async function handleSave() {
    if (!form.nameVi.trim()) { setError("Tên tiếng Việt là bắt buộc"); return; }
    setSaving(true); setError("");
    try {
      const url = modal === "edit" ? `/api/categories/${editing!.id}` : "/api/categories";
      const method = modal === "edit" ? "PUT" : "POST";
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Lỗi không xác định"); return; }
      if (modal === "edit") {
        setCategories((prev) =>
          prev.map((c) => (c.id === editing!.id ? { ...data, _count: c._count } : c))
        );
      } else {
        setCategories((prev) => [...prev, { ...data, _count: { trees: 0 } }]);
      }
      setModal(null);
    } finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setDeleteConfirm(null);
  }

  const GROWTH_OPTIONS = [
    { value: "Nhanh", label: "Nhanh / Fast" },
    { value: "Trung bình", label: "Trung bình / Medium" },
    { value: "Chậm", label: "Chậm / Slow" },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm / Search..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" /> Thêm loài cây / Add Species
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Tên cây / Species</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden md:table-cell">Tên khoa học / Scientific</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden lg:table-cell">Mùa hoa / Flower</th>
                <th className="text-center px-4 py-3 font-semibold text-slate-600">Số cây / Trees</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-600">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400">
                    <Leaf className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    Chưa có danh mục nào
                  </td>
                </tr>
              )}
              {filtered.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{cat.nameVi}</p>
                    {cat.nameEn && <p className="text-xs text-slate-400">{cat.nameEn}</p>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-slate-500 italic">
                    {cat.nameSci ?? "—"}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate-500">
                    {cat.flowerSeason ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                      <Trees className="w-3 h-3" /> {cat._count.trees}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(cat)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(cat.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-lg font-bold text-slate-800">
                {modal === "add" ? "Thêm loài cây mới / Add Species" : "Chỉnh sửa / Edit Species"}
              </h2>
              <button onClick={() => setModal(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Tên Tiếng Việt *" labelEn="Vietnamese Name">
                  <input value={form.nameVi} onChange={(e) => setForm({ ...form, nameVi: e.target.value })}
                    placeholder="Ví dụ: Bàng lá nhỏ" className={inputCls} />
                </Field>
                <Field label="Tên Tiếng Anh" labelEn="English Name">
                  <input value={form.nameEn ?? ""} onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    placeholder="e.g. Tropical Almond" className={inputCls} />
                </Field>
                <Field label="Tên Khoa học" labelEn="Scientific Name">
                  <input value={form.nameSci ?? ""} onChange={(e) => setForm({ ...form, nameSci: e.target.value })}
                    placeholder="e.g. Terminalia catappa" className={cn(inputCls, "italic")} />
                </Field>
                <Field label="Tốc độ sinh trưởng" labelEn="Growth Rate">
                  <select value={form.growthRate ?? ""} onChange={(e) => setForm({ ...form, growthRate: e.target.value })}
                    className={inputCls}>
                    <option value="">— Chọn / Select —</option>
                    {GROWTH_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </Field>
                <Field label="Mùa ra hoa" labelEn="Flower Season">
                  <input value={form.flowerSeason ?? ""} onChange={(e) => setForm({ ...form, flowerSeason: e.target.value })}
                    placeholder="Tháng 3 - 5" className={inputCls} />
                </Field>
                <Field label="Màu hoa" labelEn="Flower Color">
                  <input value={form.flowerColor ?? ""} onChange={(e) => setForm({ ...form, flowerColor: e.target.value })}
                    placeholder="Trắng, vàng, tím..." className={inputCls} />
                </Field>
              </div>
              <Field label="Đặc tính sinh thái" labelEn="Ecology Notes">
                <textarea value={form.ecology ?? ""} onChange={(e) => setForm({ ...form, ecology: e.target.value })}
                  rows={3} placeholder="Mô tả đặc điểm sinh thái, mùi hương, lá rụng..."
                  className={cn(inputCls, "resize-none")} />
              </Field>
              <Field label="Ý nghĩa Phong thủy" labelEn="Feng Shui Meaning">
                <textarea value={form.fengShui ?? ""} onChange={(e) => setForm({ ...form, fengShui: e.target.value })}
                  rows={3} placeholder="Ý nghĩa phong thủy, tác dụng với không gian sống..."
                  className={cn(inputCls, "resize-none")} />
              </Field>
              <Field label="URL Hình ảnh" labelEn="Image URL">
                <input value={form.imageUrl ?? ""} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..." className={inputCls} />
              </Field>
              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
              )}
            </div>
            <div className="flex justify-end gap-3 p-5 border-t">
              <button onClick={() => setModal(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Hủy / Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 rounded-xl transition">
                {saving ? "Đang lưu…" : "Lưu / Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Xác nhận xóa</h3>
            <p className="text-sm text-slate-600 mb-5">
              Bạn có chắc muốn xóa danh mục này? Hành động không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Hủy
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition">
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const inputCls =
  "w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent";

function Field({ label, labelEn, children }: { label: string; labelEn: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block mb-1">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className="text-xs text-slate-400 ml-1">/ {labelEn}</span>
      </label>
      {children}
    </div>
  );
}
