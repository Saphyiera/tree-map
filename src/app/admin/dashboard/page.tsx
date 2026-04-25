import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Trees, Tag, CheckCircle, AlertTriangle, AlertCircle, Clock } from "lucide-react";
import { formatRelative, formatDate } from "@/lib/utils";
import { LOG_TYPE_LABELS } from "@/types";

async function getStats() {
  const [totalTrees, totalCategories, healthy, monitoring, critical, recentLogs] =
    await Promise.all([
      prisma.tree.count(),
      prisma.treeCategory.count(),
      prisma.tree.count({ where: { status: "HEALTHY" } }),
      prisma.tree.count({ where: { status: "MONITORING" } }),
      prisma.tree.count({ where: { status: "CRITICAL" } }),
      prisma.careLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          tree: { include: { category: { select: { nameVi: true } } } },
          user: { select: { name: true } },
        },
      }),
    ]);
  return { totalTrees, totalCategories, healthy, monitoring, critical, recentLogs };
}

export default async function DashboardPage() {
  const session = await getSession();
  const stats = await getStats();

  const statCards = [
    { label: "Tổng số cây", labelEn: "Total Trees", value: stats.totalTrees, icon: Trees, color: "bg-blue-500" },
    { label: "Loài cây", labelEn: "Species", value: stats.totalCategories, icon: Tag, color: "bg-purple-500" },
    { label: "Khỏe mạnh", labelEn: "Healthy", value: stats.healthy, icon: CheckCircle, color: "bg-green-500" },
    { label: "Theo dõi", labelEn: "Monitoring", value: stats.monitoring, icon: AlertTriangle, color: "bg-yellow-500" },
    { label: "Yếu / Bệnh", labelEn: "Critical", value: stats.critical, icon: AlertCircle, color: "bg-red-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Chào mừng, {session?.user?.name}!
        </h1>
        <p className="text-slate-500 text-sm mt-0.5">
          Welcome back · Tổng quan hệ thống cây xanh
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map(({ label, labelEn, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
            <div className={`w-10 h-10 ${color} bg-opacity-10 rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color.replace("bg-", "text-")}`} />
            </div>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            <p className="text-sm text-slate-600 mt-0.5">{label}</p>
            <p className="text-xs text-slate-400">{labelEn}</p>
          </div>
        ))}
      </div>

      {/* Health breakdown bar */}
      {stats.totalTrees > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            Tình trạng tổng thể / Overall Health
          </h2>
          <div className="flex rounded-full h-4 overflow-hidden">
            <div
              className="bg-green-500 transition-all"
              style={{ width: `${(stats.healthy / stats.totalTrees) * 100}%` }}
            />
            <div
              className="bg-yellow-400 transition-all"
              style={{ width: `${(stats.monitoring / stats.totalTrees) * 100}%` }}
            />
            <div
              className="bg-red-500 transition-all"
              style={{ width: `${(stats.critical / stats.totalTrees) * 100}%` }}
            />
          </div>
          <div className="flex gap-4 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Khỏe mạnh ({stats.healthy})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> Theo dõi ({stats.monitoring})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Yếu/Bệnh ({stats.critical})</span>
          </div>
        </div>
      )}

      {/* Recent logs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Hoạt động gần đây / Recent Activity
        </h2>
        {stats.recentLogs.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Chưa có hoạt động nào</p>
        ) : (
          <div className="space-y-3">
            {stats.recentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-700">
                    <span className="font-medium">{log.user.name}</span>
                    {" "}đã{" "}
                    <span className="text-green-700">{LOG_TYPE_LABELS[log.type].vi.toLowerCase()}</span>
                    {" "}cây{" "}
                    <span className="font-medium">{log.tree.category.nameVi}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{log.content}</p>
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">
                  {formatRelative(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
