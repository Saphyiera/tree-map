import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await prisma.treeCategory.findUnique({ where: { id } });
  if (!category) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(category);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { nameVi, nameEn, nameSci, flowerSeason, flowerColor, growthRate, ecology, fengShui, imageUrl } = body;

  if (!nameVi?.trim()) {
    return NextResponse.json({ error: "Tên tiếng Việt là bắt buộc" }, { status: 400 });
  }

  const category = await prisma.treeCategory.update({
    where: { id },
    data: { nameVi, nameEn, nameSci, flowerSeason, flowerColor, growthRate, ecology, fengShui, imageUrl },
  });
  return NextResponse.json(category);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const count = await prisma.tree.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Không thể xóa — danh mục đang có ${count} cây` },
      { status: 409 }
    );
  }

  await prisma.treeCategory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
