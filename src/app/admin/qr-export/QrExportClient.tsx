"use client";
import { useState } from "react";
import { Printer, CheckSquare, Square, QrCode } from "lucide-react";
import Image from "next/image";
import type { TreeWithCategory } from "@/types";
import { formatDate } from "@/lib/utils";

export function QrExportClient({ trees }: { trees: TreeWithCategory[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  const filtered = trees.filter(
    (t) =>
      t.category.nameVi.toLowerCase().includes(search.toLowerCase()) ||
      (t.category.nameSci ?? "").toLowerCase().includes(search.toLowerCase())
  );

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((t) => t.id)));
    }
  }

  const selectedTrees = trees.filter((t) => selected.has(t.id));

  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm kiếm cây / Search trees..."
          className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button onClick={toggleAll}
          className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-sm font-medium text-slate-700 transition">
          {selected.size === filtered.length && filtered.length > 0
            ? <CheckSquare className="w-4 h-4 text-green-600" />
            : <Square className="w-4 h-4" />}
          {selected.size === filtered.length && filtered.length > 0 ? "Bỏ chọn tất cả" : "Chọn tất cả"}
        </button>
        <button
          onClick={handlePrint}
          disabled={selected.size === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white rounded-xl text-sm font-semibold transition"
        >
          <Printer className="w-4 h-4" />
          In {selected.size > 0 ? `${selected.size} tem` : "QR"}
        </button>
      </div>

      <p className="text-sm text-slate-500 no-print">
        Đã chọn / Selected: <strong>{selected.size}</strong> / {trees.length} cây
      </p>

      {/* Tree selection list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 no-print">
        {filtered.map((tree) => {
          const isSelected = selected.has(tree.id);
          return (
            <div
              key={tree.id}
              onClick={() => toggle(tree.id)}
              className={`cursor-pointer rounded-xl border-2 p-3 transition ${
                isSelected
                  ? "border-green-500 bg-green-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition ${
                  isSelected ? "bg-green-500" : "border-2 border-slate-300"
                }`}>
                  {isSelected && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 truncate">{tree.category.nameVi}</p>
                  {tree.category.nameSci && (
                    <p className="text-xs italic text-slate-400 truncate">{tree.category.nameSci}</p>
                  )}
                  {tree.plantedAt && (
                    <p className="text-xs text-slate-400">Trồng: {formatDate(tree.plantedAt)}</p>
                  )}
                </div>
                <QrCode className="w-5 h-5 text-slate-300 flex-shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Print area */}
      {selectedTrees.length > 0 && (
        <div id="print-area" className="hidden print:block">
          <div className="grid grid-cols-3 gap-4">
            {selectedTrees.map((tree) => (
              <QrLabel key={tree.id} tree={tree} />
            ))}
          </div>
        </div>
      )}

      {/* Preview of selected QRs */}
      {selectedTrees.length > 0 && (
        <div className="no-print">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            Xem trước tem QR / Preview ({selectedTrees.length} tem)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {selectedTrees.map((tree) => (
              <QrLabel key={tree.id} tree={tree} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function QrLabel({ tree }: { tree: TreeWithCategory }) {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const qrUrl = `/api/qr/${tree.qrCode}`;

  return (
    <div className="bg-white border-2 border-slate-200 rounded-xl p-3 text-center flex flex-col items-center gap-2 print:border print:rounded-none print:shadow-none print:break-inside-avoid">
      <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-8 2v2h-4.5L8 7V3a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v18h2V9c1 0 3-.5 3-.5S7 16 11 16s6-4 6-4z" />
        </svg>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qrUrl}
        alt={`QR ${tree.category.nameVi}`}
        width={120}
        height={120}
        className="w-28 h-28 object-contain"
      />

      <div className="text-center">
        <p className="text-xs font-bold text-slate-800 leading-tight">{tree.category.nameVi}</p>
        {tree.category.nameSci && (
          <p className="text-[10px] italic text-slate-400 leading-tight">{tree.category.nameSci}</p>
        )}
        {tree.plantedAt && (
          <p className="text-[10px] text-slate-500 mt-0.5">Trồng: {formatDate(tree.plantedAt)}</p>
        )}
        <p className="text-[9px] text-slate-300 mt-0.5 font-mono truncate max-w-[120px]">{tree.qrCode.slice(0, 12)}…</p>
      </div>
      <p className="text-[9px] text-slate-400">Quét QR để biết thêm thông tin</p>
    </div>
  );
}
