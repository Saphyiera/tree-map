"use client";
import { useState, useEffect } from "react";
import { Search, X, Plus, ChevronRight, QrCode, ExternalLink } from "lucide-react";
import type { TreeWithCategory, CareLogWithUser } from "@/types";
import { STATUS_LABELS, LOG_TYPE_LABELS } from "@/types";
import { formatDate, formatRelative, getTreeAge, cn } from "@/lib/utils";

interface Category { id: string; nameVi: string; }

interface TreeWithLogs extends TreeWithCategory {
  logs: CareLogWithUser[];
}

const STATUS_FILTER = [
  { value: "", label: "Tất cả / All" },
  { value: "HEALTHY", label: "Khỏe mạnh" },
  { value: "MONITORING", label: "Theo dõi" },
  { value: "CRITICAL", label: "Yếu/Bệnh" },
];

const LOG_TYPES = [
  { value: "FERTILIZE", label: "Bón phân" },
  { value: "PRUNE", label: "Cắt tỉa" },
  { value: "SPRAY", label: "Phun thuốc" },
  { value: "INSPECT", label: "Kiểm tra" },
  { value: "OTHER", label: "Khác" },
] as const;

export function TreesClient({ initialTrees, categories }: { initialTrees: TreeWithLogs[]; categories: Category[] }) {
  const [trees, setTrees] = useState(initialTrees);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedTree, setSelectedTree] = useState<TreeWithLogs | null>(null);
  const [logs, setLogs] = useState<CareLogWithUser[]>([]);
  const [logForm, setLogForm] = useState({ type: "INSPECT" as const, content: "" });
  const [logSaving, setLogSaving] = useState(false);
  const [logError, setLogError] = useState("");

  useEffect(() => {
    if (selectedTree) {
      setLogs(selectedTree.logs);
    }
  }, [selectedTree]);

  const filtered = trees.filter((t) => {
    const matchSearch =
      t.category.nameVi.toLowerCase().includes(search.toLowerCase()) ||
      (t.category.nameEn ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (t.nursery ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || t.status === statusFilter;
    const matchCat = !categoryFilter || t.category.id === categoryFilter;
    return matchSearch && matchStatus && matchCat;
  });

  async function loadLogs(treeId: string) {
    const res = await fetch(`/api/trees/${treeId}/logs`);
    if (res.ok) setLogs(await res.json());
  }

  function openTree(tree: TreeWithLogs) {
    setSelectedTree(tree);
    loadLogs(tree.id);
    setLogForm({ type: "INSPECT", content: "" });
    setLogError("");
  }

  async function submitLog() {
    if (!logForm.content.trim()) { setLogError("Nội dung không được để trống"); return; }
    if (!selectedTree) return;
    setLogSaving(true); setLogError("");
    try {
      const res = await fetch(`/api/trees/${selectedTree.id}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logForm),
      });
      const data = await res.json();
      if (!res.ok) { setLogError(data.error); return; }
      setLogs((prev) => [data, ...prev]);
      setLogForm({ type: "INSPECT", content: "" });
    } finally { setLogSaving(false); }
  }

  async function handleUpdateStatus(id: string, status: string) {
    const res = await fetch(`/api/trees/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setTrees((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
      if (selectedTree?.id === id) setSelectedTree((prev) => prev ? { ...prev, ...data } : prev);
    }
  }

  const inputCls = "w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      {/* Tree list */}
      <div className={cn("xl:col-span-2 space-y-4", selectedTree && "hidden xl:block")}>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm / Search..."
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500">
            {STATUS_FILTER.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">Tất cả loài</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nameVi}</option>)}
          </select>
        </div>

        <p className="text-sm text-slate-500">{filtered.length} cây / trees</p>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Loài cây / Species</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden md:table-cell">Trạng thái</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden lg:table-cell">Tuổi / Age</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden lg:table-cell">Vườn ươm</th>
                  <th className="text-right px-4 py-3 font-semibold text-slate-600"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((tree) => {
                  const status = STATUS_LABELS[tree.status];
                  return (
                    <tr key={tree.id} className="hover:bg-slate-50 transition cursor-pointer" onClick={() => openTree(tree)}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{tree.category.nameVi}</p>
                        {tree.category.nameSci && <p className="text-xs italic text-slate-400">{tree.category.nameSci}</p>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: status.color + "22", color: status.color }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.color }} />
                          {status.vi}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                        {getTreeAge(tree.plantedAt)}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                        {tree.nursery ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ChevronRight className="w-4 h-4 text-slate-300 ml-auto" />
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">Không có cây nào</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <div className="xl:col-span-1">
        {selectedTree ? (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
            {/* Header */}
            <div className="flex items-start justify-between p-4 border-b">
              <div>
                <h3 className="font-bold text-slate-800">{selectedTree.category.nameVi}</h3>
                {selectedTree.category.nameSci && (
                  <p className="text-xs italic text-slate-400">{selectedTree.category.nameSci}</p>
                )}
              </div>
              <button onClick={() => setSelectedTree(null)} className="xl:hidden p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tree info */}
            <div className="p-4 space-y-3 border-b">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{ background: STATUS_LABELS[selectedTree.status].color + "22", color: STATUS_LABELS[selectedTree.status].color }}>
                  <span className="w-2 h-2 rounded-full" style={{ background: STATUS_LABELS[selectedTree.status].color }} />
                  {STATUS_LABELS[selectedTree.status].vi}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div><span className="text-slate-400">Ngày trồng:</span><br />{formatDate(selectedTree.plantedAt)}</div>
                <div><span className="text-slate-400">Tuổi cây:</span><br />{getTreeAge(selectedTree.plantedAt)}</div>
                <div><span className="text-slate-400">Vườn ươm:</span><br />{selectedTree.nursery ?? "—"}</div>
                <div><span className="text-slate-400">Tọa độ:</span><br />({Math.round(selectedTree.x)}, {Math.round(selectedTree.y)})</div>
              </div>
              {selectedTree.notes && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">{selectedTree.notes}</p>
              )}

              {/* Status update */}
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">Cập nhật trạng thái:</p>
                <div className="flex gap-1.5 flex-wrap">
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <button key={k} onClick={() => handleUpdateStatus(selectedTree.id, k)}
                      disabled={selectedTree.status === k}
                      className="px-2 py-1 text-xs rounded-lg border transition disabled:opacity-40"
                      style={{ borderColor: v.color, color: v.color, background: selectedTree.status === k ? v.color + "22" : "white" }}>
                      {v.vi.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* QR & Link */}
              <div className="flex gap-2">
                <a href={`/api/qr/${selectedTree.qrCode}`} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition">
                  <QrCode className="w-3.5 h-3.5" /> QR Code
                </a>
                <a href={`/tree/${selectedTree.qrCode}`} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs bg-green-50 hover:bg-green-100 text-green-700 rounded-lg font-medium transition">
                  <ExternalLink className="w-3.5 h-3.5" /> Xem public
                </a>
              </div>
            </div>

            {/* Care log */}
            <div className="p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">
                Lịch sử chăm sóc / Care History
              </h4>

              {/* Add log form */}
              <div className="space-y-2 mb-4 bg-green-50 rounded-xl p-3">
                <select value={logForm.type} onChange={(e) => setLogForm({ ...logForm, type: e.target.value as typeof logForm.type })}
                  className={inputCls + " text-xs"}>
                  {LOG_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <textarea value={logForm.content} onChange={(e) => setLogForm({ ...logForm, content: e.target.value })}
                  rows={2} placeholder="Ghi chú công việc đã thực hiện..."
                  className={inputCls + " resize-none text-xs"} />
                {logError && <p className="text-xs text-red-600">{logError}</p>}
                <button onClick={submitLog} disabled={logSaving}
                  className="w-full flex items-center justify-center gap-1.5 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-xs font-semibold rounded-lg transition">
                  <Plus className="w-3.5 h-3.5" />
                  {logSaving ? "Đang lưu…" : "Ghi nhận / Add Log"}
                </button>
              </div>

              {/* Log list */}
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">Chưa có lịch sử chăm sóc</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex gap-2 text-xs">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium">
                            {LOG_TYPE_LABELS[log.type].vi}
                          </span>
                          <span className="text-slate-400">{log.user.name}</span>
                        </div>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{log.content}</p>
                      </div>
                      <span className="text-slate-400 flex-shrink-0">{formatRelative(log.createdAt)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
            <p className="text-slate-400 text-sm">Chọn một cây để xem chi tiết</p>
            <p className="text-slate-300 text-xs mt-1">Select a tree to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
