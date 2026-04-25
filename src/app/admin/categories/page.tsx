import { prisma } from "@/lib/db";
import { CategoriesClient } from "./CategoriesClient";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.treeCategory.findMany({
    orderBy: { nameVi: "asc" },
    include: { _count: { select: { trees: true } } },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Danh mục Cây xanh</h1>
        <p className="text-slate-500 text-sm mt-0.5">Tree Species Categories</p>
      </div>
      <CategoriesClient initialCategories={categories} />
    </div>
  );
}
