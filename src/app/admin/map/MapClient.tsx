"use client";
import dynamic from "next/dynamic";
import { useState, useCallback } from "react";
import { Plus, X, Check } from "lucide-react";
import type { TreeWithCategory } from "@/types";
import { STATUS_LABELS } from "@/types";
import { formatDate } from "@/lib/utils";

const MapView = dynamic(
  () => import("@/components/map/MapView").then((m) => ({ default: m.MapView })),
  { ssr: false, loading: () => <div className="h-[500px] bg-green-50 rounded-xl animate-pulse flex items-center justify-center text-green-700 text-sm">Đang tải bản đồ…</div> }
);

interface Category { id: string; nameVi: string; nameEn: string | null; }

interface Props {
  initialTrees: TreeWithCategory[];
  categories: Category[];
}

const STATUS_OPTIONS = [
  { value: "HEALTHY", label: "Khỏe mạnh / Healthy" },
  { value: "MONITORING", label: "Theo dõi / Monitoring" },
  { value: "CRITICAL", label: "Yếu/Bệnh / Critical" },
] as const;

const EMPTY_FORM = {
  categoryId: "", status: "HEALTHY" as const, nursery: "", plantedAt: "", notes: "",
};

export function MapClient({ initialTrees, categories }: Props) {
  const [trees, setTrees] = useState<TreeWithCategory[]>(initialTrees);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dropMode, setDropMode] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedTree = trees.find((t) => t.id === selectedId) ?? null;

  const handleDropPin = useCallback((x: number, y: number) => {
    setPendingCoords({ x, y });
    setDropMode(false);
  }, []);

  async function handleCreateTree() {
    if (!form.categoryId) { setError("Vui lòng chọn loài cây"); return; }
    if (!pendingCoords) return;
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/trees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...pendingCoords }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setTrees((prev) => [...prev, data]);
      setPendingCoords(null);
      setForm(EMPTY_FORM);
    } finally { setSaving(false); }
  }

  async function handleUpdateStatus(id: string, status: string) {
    const res = await fetch(`/api/trees/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setTrees((prev) => prev.map((t) => (t.id === id ? data : t)));
    }
  }

  async function handleDeleteTree(id: string) {
    if (!confirm("Xác nhận xóa cây này khỏi bản đồ?")) return;
    const res = await fetch(`/api/trees/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTrees((prev) => prev.filter((t) => t.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
  }

  const inputCls = "w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
      {/* Map area */}
      <div className="xl:col-span-3 space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => { setDropMode(!dropMode); setPendingCoords(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              dropMode
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {dropMode ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {dropMode ? "Hủy / Cancel" : "Thêm cây / Add Tree"}
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <span key={k} className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full inline-block" style={{ background: v.color }} />
                {v.vi}
              </span>
            ))}
          </div>
        </div>

        <MapView
          trees={trees}
          onDropPin={handleDropPin}
          editMode={dropMode}
          selectedTreeId={selectedId}
          onSelectTree={setSelectedId}
        />

        {/* Summary bar */}
        <div className="flex gap-4 text-sm text-slate-600 bg-white rounded-xl border border-slate-100 px-4 py-2.5">
          <span>Tổng: <strong>{trees.length}</strong> cây</span>
          <span className="text-green-600">● {trees.filter((t) => t.status === "HEALTHY").length} khỏe</span>
          <span className="text-yellow-500">● {trees.filter((t) => t.status === "MONITORING").length} theo dõi</span>
          <span className="text-red-500">● {trees.filter((t) => t.status === "CRITICAL").length} yếu/bệnh</span>
        </div>
      </div>

      {/* Sidebar panel */}
      <div className="xl:col-span-1 space-y-4">
        {/* Create form - show after dropping pin */}
        {pendingCoords && !dropMode && (
          <div className="bg-white rounded-xl border border-green-200 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-green-800">
                📍 Tạo cây mới / New Tree
              </h3>
              <button onClick={() => setPendingCoords(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Vị trí: ({Math.round(pendingCoords.x)}, {Math.round(pendingCoords.y)})
            </p>
            <div className="space-y-2.5">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Loài cây *</label>
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputCls}>
                  <option value="">— Chọn loài —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameVi}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Tình trạng</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as typeof form.status })} className={inputCls}>
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Vườn ươm nguồn gốc</label>
                <input value={form.nursery} onChange={(e) => setForm({ ...form, nursery: e.target.value })}
                  placeholder="Tên vườn ươm..." className={inputCls} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Ngày trồng</label>
                <input type="date" value={form.plantedAt} onChange={(e) => setForm({ ...form, plantedAt: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Ghi chú</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2} className={`${inputCls} resize-none`} />
              </div>
            </div>
            {error && <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded-lg">{error}</p>}
            <button onClick={handleCreateTree} disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-sm font-semibold rounded-xl transition">
              <Check className="w-4 h-4" />
              {saving ? "Đang lưu…" : "Tạo cây / Create"}
            </button>
          </div>
        )}

        {/* Selected tree detail */}
        {selectedTree && !pendingCoords && (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">{selectedTree.category.nameVi}</h3>
                {selectedTree.category.nameSci && (
                  <p className="text-xs italic text-slate-400">{selectedTree.category.nameSci}</p>
                )}
              </div>
              <button onClick={() => setSelectedId(null)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{
                background: STATUS_LABELS[selectedTree.status].color + "22",
                color: STATUS_LABELS[selectedTree.status].color,
              }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: STATUS_LABELS[selectedTree.status].color }} />
              {STATUS_LABELS[selectedTree.status].vi}
            </div>

            <div className="space-y-1 text-xs text-slate-600">
              <p>📍 Tọa độ: ({Math.round(selectedTree.x)}, {Math.round(selectedTree.y)})</p>
              {selectedTree.plantedAt && <p>📅 Trồng: {formatDate(selectedTree.plantedAt)}</p>}
              {selectedTree.nursery && <p>🌱 Vườn ươm: {selectedTree.nursery}</p>}
              {selectedTree.notes && <p>📝 {selectedTree.notes}</p>}
            </div>

            <div className="border-t pt-3">
              <p className="text-xs font-medium text-slate-500 mb-2">Cập nhật tình trạng:</p>
              <div className="flex gap-2 flex-wrap">
                {STATUS_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => handleUpdateStatus(selectedTree.id, o.value)}
                    disabled={selectedTree.status === o.value}
                    className="px-2 py-1 text-xs rounded-lg border transition disabled:opacity-40"
                    style={{
                      borderColor: STATUS_LABELS[o.value].color,
                      color: STATUS_LABELS[o.value].color,
                      background: selectedTree.status === o.value ? STATUS_LABELS[o.value].color + "22" : "white",
                    }}
                  >
                    {STATUS_LABELS[o.value].vi.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 border-t pt-3">
              <a
                href={`/admin/trees?id=${selectedTree.id}`}
                className="flex-1 text-center py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
              >
                Xem chi tiết
              </a>
              <button
                onClick={() => handleDeleteTree(selectedTree.id)}
                className="flex-1 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition"
              >
                Xóa khỏi bản đồ
              </button>
            </div>
          </div>
        )}

        {/* Legend when nothing selected */}
        {!selectedTree && !pendingCoords && (
          <div className="bg-white rounded-xl border border-slate-100 p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Hướng dẫn / Guide</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>• Nhấn <strong>Thêm cây</strong> → nhấp bản đồ để thả ghim</li>
              <li>• Nhấp vào ghim để xem chi tiết cây</li>
              <li>• Cập nhật tình trạng trực tiếp trên panel</li>
            </ul>
            <div className="mt-4 space-y-1.5">
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: v.color }} />
                  <span className="text-slate-600">{v.vi} / {v.en}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
