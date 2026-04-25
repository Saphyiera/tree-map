import { prisma } from "@/lib/db";
import { QrExportClient } from "./QrExportClient";

export const dynamic = "force-dynamic";

export default async function QrExportPage() {
  const trees = await prisma.tree.findMany({
    include: { category: true },
    orderBy: [{ category: { nameVi: "asc" } }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Xuất mã QR</h1>
        <p className="text-slate-500 text-sm mt-0.5">QR Export — In tem gắn thân cây</p>
      </div>
      <QrExportClient trees={trees as never} />
    </div>
  );
}
