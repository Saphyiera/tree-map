import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [totalTrees, totalCategories, healthy, monitoring, critical, recentLogs] =
    await Promise.all([
      prisma.tree.count(),
      prisma.treeCategory.count(),
      prisma.tree.count({ where: { status: "HEALTHY" } }),
      prisma.tree.count({ where: { status: "MONITORING" } }),
      prisma.tree.count({ where: { status: "CRITICAL" } }),
      prisma.careLog.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          tree: { include: { category: { select: { nameVi: true } } } },
          user: { select: { name: true } },
        },
      }),
    ]);

  return NextResponse.json({
    totalTrees,
    totalCategories,
    healthy,
    monitoring,
    critical,
    recentLogs,
  });
}
