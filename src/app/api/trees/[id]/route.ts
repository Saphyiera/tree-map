import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tree = await prisma.tree.findUnique({
    where: { id },
    include: {
      category: true,
      logs: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
  if (!tree) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(tree);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { categoryId, x, y, status, nursery, plantedAt, notes } = body;

  const tree = await prisma.tree.update({
    where: { id },
    data: {
      ...(categoryId ? { categoryId } : {}),
      ...(x != null ? { x: Number(x) } : {}),
      ...(y != null ? { y: Number(y) } : {}),
      ...(status ? { status } : {}),
      ...(nursery !== undefined ? { nursery } : {}),
      ...(plantedAt !== undefined ? { plantedAt: plantedAt ? new Date(plantedAt) : null } : {}),
      ...(notes !== undefined ? { notes } : {}),
    },
    include: { category: true },
  });
  return NextResponse.json(tree);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.tree.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
