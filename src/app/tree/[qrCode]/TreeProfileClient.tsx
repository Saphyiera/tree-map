"use client";
import { useState } from "react";
import Image from "next/image";
import { Leaf, Share2, Copy, Check, TreePine, Sparkles, Calendar, MapPin } from "lucide-react";
import { STATUS_LABELS } from "@/types";
import { formatDate, getTreeAge, cn } from "@/lib/utils";

interface TreeData {
  id: string;
  qrCode: string;
  x: number;
  y: number;
  status: "HEALTHY" | "MONITORING" | "CRITICAL";
  nursery: string | null;
  plantedAt: Date | string | null;
  notes: string | null;
  category: {
    nameVi: string;
    nameEn: string | null;
    nameSci: string | null;
    flowerSeason: string | null;
    flowerColor: string | null;
    growthRate: string | null;
    ecology: string | null;
    fengShui: string | null;
    imageUrl: string | null;
  };
}

type Tab = "ecology" | "fengshui";

const PLACEHOLDER_IMAGES: Record<string, string> = {
  default: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80",
};

export function TreeProfileClient({ tree }: { tree: TreeData }) {
  const [activeTab, setActiveTab] = useState<Tab>("ecology");
  const [copied, setCopied] = useState(false);
  const statusInfo = STATUS_LABELS[tree.status];

  const imageUrl = tree.category.imageUrl || PLACEHOLDER_IMAGES.default;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `🌿 Khám phá cây ${tree.category.nameVi} tại khu đô thị xanh! Cây được trồng ${tree.plantedAt ? "ngày " + formatDate(tree.plantedAt) : ""}, đang sinh trưởng tốt.`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  function handleShareFacebook() {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, "_blank", "width=600,height=400");
  }

  function handleShareZalo() {
    window.open(`https://zalo.me/share/chat?shareUrl=${encodeURIComponent(shareUrl)}&shareText=${encodeURIComponent(shareText)}`, "_blank");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-800">
      {/* Hero image */}
      <div className="relative h-72 sm:h-80 overflow-hidden">
        <img
          src={imageUrl}
          alt={tree.category.nameVi}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-green-900 via-transparent to-transparent" />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-safe-top pt-4">
          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1.5">
            <Leaf className="w-4 h-4 text-green-300" />
            <span className="text-white text-xs font-semibold">TreeMap</span>
          </div>
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-sm"
            style={{ background: statusInfo.color + "33", color: "white", border: `1px solid ${statusInfo.color}55` }}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: statusInfo.color }} />
            {statusInfo.vi}
          </div>
        </div>
      </div>

      {/* Main card */}
      <div className="relative -mt-8 mx-3 sm:mx-auto sm:max-w-lg">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Tree name section */}
          <div className="px-5 pt-6 pb-4 text-center border-b border-slate-100">
            <h1 className="text-2xl font-bold text-slate-800">{tree.category.nameVi}</h1>
            {tree.category.nameEn && (
              <p className="text-sm text-slate-500 mt-0.5">{tree.category.nameEn}</p>
            )}
            {tree.category.nameSci && (
              <p className="text-sm italic text-slate-400 mt-0.5">{tree.category.nameSci}</p>
            )}

            {/* Info chips */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {tree.plantedAt && (
                <div className="flex items-center gap-1.5 bg-green-50 text-green-700 rounded-full px-3 py-1.5 text-sm font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  {getTreeAge(tree.plantedAt)}
                </div>
              )}
              {tree.nursery && (
                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 rounded-full px-3 py-1.5 text-sm">
                  <MapPin className="w-3.5 h-3.5" />
                  {tree.nursery}
                </div>
              )}
              {tree.category.growthRate && (
                <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 rounded-full px-3 py-1.5 text-sm">
                  <TreePine className="w-3.5 h-3.5" />
                  Sinh trưởng: {tree.category.growthRate}
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab("ecology")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition border-b-2",
                activeTab === "ecology"
                  ? "border-green-500 text-green-700 bg-green-50"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              )}
            >
              <TreePine className="w-4 h-4" />
              Sinh thái
            </button>
            <button
              onClick={() => setActiveTab("fengshui")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition border-b-2",
                activeTab === "fengshui"
                  ? "border-amber-500 text-amber-700 bg-amber-50"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              )}
            >
              <Sparkles className="w-4 h-4" />
              Phong thủy
            </button>
          </div>

          {/* Tab content */}
          <div className="px-5 py-5 min-h-[200px]">
            {activeTab === "ecology" && (
              <div className="space-y-4">
                {(tree.category.flowerSeason || tree.category.flowerColor) && (
                  <div className="bg-pink-50 rounded-2xl p-4">
                    <p className="text-xs font-bold text-pink-800 uppercase tracking-wide mb-2">
                      🌸 Hoa nở / Flowering
                    </p>
                    <div className="space-y-1 text-sm text-pink-700">
                      {tree.category.flowerSeason && (
                        <p><span className="font-medium">Mùa hoa:</span> {tree.category.flowerSeason}</p>
                      )}
                      {tree.category.flowerColor && (
                        <p><span className="font-medium">Màu hoa:</span> {tree.category.flowerColor}</p>
                      )}
                    </div>
                  </div>
                )}

                {tree.category.ecology ? (
                  <div className="bg-green-50 rounded-2xl p-4">
                    <p className="text-xs font-bold text-green-800 uppercase tracking-wide mb-2">
                      🌿 Đặc điểm sinh thái / Ecology
                    </p>
                    <p className="text-sm text-green-800 leading-relaxed">{tree.category.ecology}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm text-center py-8">Chưa có thông tin sinh thái</p>
                )}

                {tree.plantedAt && (
                  <div className="bg-slate-50 rounded-2xl p-4">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                      📅 Thông tin trồng cây
                    </p>
                    <div className="space-y-1 text-sm text-slate-700">
                      <p><span className="font-medium">Ngày trồng:</span> {formatDate(tree.plantedAt)}</p>
                      <p><span className="font-medium">Tuổi cây:</span> {getTreeAge(tree.plantedAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "fengshui" && (
              <div className="space-y-4">
                {tree.category.fengShui ? (
                  <div className="bg-amber-50 rounded-2xl p-4">
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-2">
                      ✨ Ý nghĩa Phong thủy / Feng Shui
                    </p>
                    <p className="text-sm text-amber-900 leading-relaxed">{tree.category.fengShui}</p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Sparkles className="w-8 h-8 text-amber-200 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">Chưa có thông tin phong thủy</p>
                  </div>
                )}

                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-100">
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-2">
                    🏡 Không gian sống
                  </p>
                  <p className="text-sm text-amber-800 leading-relaxed">
                    Cây xanh mang lại không gian trong lành, giảm nhiệt độ môi trường và tạo cảm giác thư thái, bình yên cho không gian sống của bạn.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Social share */}
          <div className="px-5 pb-6 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500 text-center mb-3 font-medium uppercase tracking-wide">
              Chia sẻ / Share
            </p>
            <div className="flex gap-2.5">
              <button
                onClick={handleShareFacebook}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>
              <button
                onClick={handleShareZalo}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl text-sm font-semibold transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.247l-1.097 5.168c-.082.386-.303.48-.614.299l-1.697-1.25-.82.787c-.09.09-.166.166-.341.166l.12-1.72 3.12-2.818c.136-.12-.03-.187-.208-.067L7.667 12.38l-1.659-.518c-.36-.113-.367-.36.075-.534l6.475-2.496c.3-.109.562.067.464.415h.54z"/>
                </svg>
                Zalo
              </button>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-semibold transition"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-green-200/60 text-xs">
            TreeMap · Hệ thống Quản lý Cây Xanh Thông Minh
          </p>
        </div>
      </div>
    </div>
  );
}
