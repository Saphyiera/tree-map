import { prisma } from "@/lib/db";
import { TreesClient } from "./TreesClient";

export const dynamic = "force-dynamic";

export default async function TreesPage() {
  const [trees, categories] = await Promise.all([
    prisma.tree.findMany({
      include: { category: true, logs: { include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 5 } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.treeCategory.findMany({ orderBy: { nameVi: "asc" } }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Cây xanh</h1>
        <p className="text-slate-500 text-sm mt-0.5">Tree Management — Danh sách & Lịch sử chăm sóc</p>
      </div>
      <TreesClient initialTrees={trees as never} categories={categories} />
    </div>
  );
}
