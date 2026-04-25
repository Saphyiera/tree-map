import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TreeProfileClient } from "./TreeProfileClient";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ qrCode: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { qrCode } = await params;
  const tree = await prisma.tree.findUnique({
    where: { qrCode },
    include: { category: true },
  });
  if (!tree) return { title: "Không tìm thấy cây" };
  return {
    title: `${tree.category.nameVi} — TreeMap`,
    description: tree.category.ecology ?? `Khám phá thông tin về cây ${tree.category.nameVi}`,
    openGraph: {
      title: `🌿 ${tree.category.nameVi}`,
      description: tree.category.ecology ?? `Tìm hiểu về cây ${tree.category.nameVi} tại khu đô thị`,
      images: tree.category.imageUrl ? [tree.category.imageUrl] : [],
    },
  };
}

export default async function TreeProfilePage({ params }: Props) {
  const { qrCode } = await params;

  const tree = await prisma.tree.findUnique({
    where: { qrCode },
    include: {
      category: true,
      logs: {
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!tree) notFound();

  return <TreeProfileClient tree={tree as never} />;
}
