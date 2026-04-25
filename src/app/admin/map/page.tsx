import { prisma } from "@/lib/db";
import { MapClient } from "./MapClient";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const [trees, categories] = await Promise.all([
    prisma.tree.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.treeCategory.findMany({ orderBy: { nameVi: "asc" } }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Bản đồ Cây xanh</h1>
        <p className="text-slate-500 text-sm mt-0.5">Tree Map View — Tổng mặt bằng dự án</p>
      </div>
      <MapClient initialTrees={trees as never} categories={categories} />
    </div>
  );
}
