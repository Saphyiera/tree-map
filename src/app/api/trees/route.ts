import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? undefined;
  const categoryId = searchParams.get("categoryId") ?? undefined;

  const trees = await prisma.tree.findMany({
    where: {
      ...(status ? { status: status as never } : {}),
      ...(categoryId ? { categoryId } : {}),
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(trees);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { categoryId, x, y, status, nursery, plantedAt, notes } = body;

  if (!categoryId || x == null || y == null) {
    return NextResponse.json({ error: "categoryId, x, y là bắt buộc" }, { status: 400 });
  }

  const tree = await prisma.tree.create({
    data: {
      categoryId,
      x: Number(x),
      y: Number(y),
      status: status ?? "HEALTHY",
      nursery,
      plantedAt: plantedAt ? new Date(plantedAt) : null,
      notes,
    },
    include: { category: true },
  });
  return NextResponse.json(tree, { status: 201 });
}
