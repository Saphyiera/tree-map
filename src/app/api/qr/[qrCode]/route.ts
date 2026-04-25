import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(req: NextRequest, { params }: { params: Promise<{ qrCode: string }> }) {
  const { qrCode } = await params;
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const url = `${baseUrl}/tree/${qrCode}`;

  const png = await QRCode.toBuffer(url, {
    errorCorrectionLevel: "H",
    width: 400,
    margin: 2,
    color: { dark: "#1a3a1a", light: "#ffffff" },
  });

  return new NextResponse(png as unknown as BodyInit, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
