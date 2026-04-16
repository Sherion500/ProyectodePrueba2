"use client";

import { useEffect, useState } from "react";
import { Package, Users, MessageSquare, ImageIcon } from "lucide-react";
import type { DashboardStats } from "@/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/dashboard", { credentials: "include" });
        if (!res.ok) throw new Error("Error al cargar estadisticas");
        const data = await res.json();
        setStats(data.stats);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Productos",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: "text-blue-400",
      bg: "bg-blue-600/20",
    },
    {
      label: "Usuarios",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "text-green-400",
      bg: "bg-green-600/20",
    },
    {
      label: "Respuestas",
      value: stats?.totalReplies ?? 0,
      icon: MessageSquare,
      color: "text-yellow-400",
      bg: "bg-yellow-600/20",
    },
    {
      label: "Imagenes",
      value: stats?.totalImages ?? 0,
      icon: ImageIcon,
      color: "text-purple-400",
      bg: "bg-purple-600/20",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-gray-900 rounded-xl border border-gray-800 p-5"
            >
              {loading ? (
                <div className="animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-800" />
                    <div className="h-4 w-20 bg-gray-800 rounded" />
                  </div>
                  <div className="h-8 w-16 bg-gray-800 rounded" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}
                    >
                      <Icon size={20} className={card.color} />
                    </div>
                    <span className="text-sm text-gray-400">{card.label}</span>
                  </div>
                  <p className="text-3xl font-bold text-white">{card.value}</p>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
