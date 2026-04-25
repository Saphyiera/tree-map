import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const logs = await prisma.careLog.findMany({
    where: { treeId: id },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: treeId } = await params;
  const body = await req.json();
  const { type, content } = body;

  if (!type || !content?.trim()) {
    return NextResponse.json({ error: "type và content là bắt buộc" }, { status: 400 });
  }

  const userId = (session.user as { id: string }).id;
  const log = await prisma.careLog.create({
    data: { treeId, userId, type, content },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(log, { status: 201 });
}
