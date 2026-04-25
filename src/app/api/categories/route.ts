import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const categories = await prisma.treeCategory.findMany({
    orderBy: { nameVi: "asc" },
    include: { _count: { select: { trees: true } } },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { nameVi, nameEn, nameSci, flowerSeason, flowerColor, growthRate, ecology, fengShui, imageUrl } = body;

  if (!nameVi?.trim()) {
    return NextResponse.json({ error: "Tên tiếng Việt là bắt buộc" }, { status: 400 });
  }

  const category = await prisma.treeCategory.create({
    data: { nameVi, nameEn, nameSci, flowerSeason, flowerColor, growthRate, ecology, fengShui, imageUrl },
  });
  return NextResponse.json(category, { status: 201 });
}
