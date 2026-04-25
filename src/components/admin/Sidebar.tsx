"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Leaf, LayoutDashboard, Tag, Map, Trees, QrCode, LogOut, Menu, X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard", labelEn: "Overview" },
  { href: "/admin/categories", icon: Tag, label: "Danh mục cây", labelEn: "Categories" },
  { href: "/admin/map", icon: Map, label: "Bản đồ", labelEn: "Map View" },
  { href: "/admin/trees", icon: Trees, label: "Quản lý cây", labelEn: "Trees" },
  { href: "/admin/qr-export", icon: QrCode, label: "Xuất QR", labelEn: "QR Export" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-green-800">
        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-tight">TreeMap</p>
          <p className="text-green-300 text-xs">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, icon: Icon, label, labelEn }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                active
                  ? "bg-white/20 text-white font-semibold"
                  : "text-green-100 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="leading-tight">{label}</span>
                <span className="text-xs text-green-300 leading-tight">{labelEn}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-green-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-green-100 hover:bg-white/10 hover:text-white transition-all w-full"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Đăng xuất / Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-green-700 text-white rounded-xl shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "lg:hidden fixed left-0 top-0 h-full w-64 bg-green-800 z-40 transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-green-800 flex-shrink-0">
        <SidebarContent />
      </aside>
    </>
  );
}
