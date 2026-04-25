import type { Role, TreeStatus, LogType } from "@prisma/client";

export type { Role, TreeStatus, LogType };

export interface TreeWithCategory {
  id: string;
  qrCode: string;
  x: number;
  y: number;
  status: TreeStatus;
  nursery: string | null;
  plantedAt: Date | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: {
    id: string;
    nameVi: string;
    nameEn: string | null;
    nameSci: string | null;
    imageUrl: string | null;
    flowerSeason: string | null;
    flowerColor: string | null;
    growthRate: string | null;
    ecology: string | null;
    fengShui: string | null;
  };
}

export interface CareLogWithUser {
  id: string;
  type: LogType;
  content: string;
  createdAt: Date;
  user: { id: string; name: string; email: string };
}

export const STATUS_LABELS: Record<TreeStatus, { vi: string; en: string; color: string }> = {
  HEALTHY: { vi: "Khỏe mạnh", en: "Healthy", color: "#22c55e" },
  MONITORING: { vi: "Đang theo dõi", en: "Monitoring", color: "#eab308" },
  CRITICAL: { vi: "Yếu / Sâu bệnh", en: "Critical", color: "#ef4444" },
};

export const LOG_TYPE_LABELS: Record<LogType, { vi: string; en: string }> = {
  FERTILIZE: { vi: "Bón phân", en: "Fertilize" },
  PRUNE: { vi: "Cắt tỉa", en: "Prune" },
  SPRAY: { vi: "Phun thuốc", en: "Spray" },
  INSPECT: { vi: "Kiểm tra", en: "Inspect" },
  OTHER: { vi: "Khác", en: "Other" },
};
