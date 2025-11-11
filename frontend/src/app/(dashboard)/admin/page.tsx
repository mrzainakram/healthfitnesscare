"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/api-client";

type AdminUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  createdAtUtc: string;
  updatedAtUtc: string;
};

type AnalyticsResponse = {
  totalUsers: number;
  activeUsersLast7Days: number;
};

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!token) {
        router.replace("/login");
      } else if (user?.role !== "admin") {
        router.replace("/dashboard");
      }
    }
  }, [loading, token, user, router]);

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get<AdminUser[]>("/api/admin/users")).data,
    enabled: !!token && user?.role === "admin",
  });

  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => (await api.get<AnalyticsResponse>("/api/admin/analytics")).data,
    enabled: !!token && user?.role === "admin",
  });

  if (!token || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="space-y-2">
          <span className="text-xs uppercase tracking-wide text-cyan-300">Admin</span>
          <h1 className="text-3xl font-semibold text-white">Control center</h1>
          <p className="text-sm text-slate-400">
            Users ko manage karein, system analytics dekhein aur platform ki health monitor karein.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
            <p className="text-sm text-slate-400">Total users</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {analyticsQuery.data?.totalUsers ?? "--"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
            <p className="text-sm text-slate-400">Active (7 days)</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {analyticsQuery.data?.activeUsersLast7Days ?? "--"}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold text-white">Users list</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-white/5">
            <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {usersQuery.data?.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-950/60">
                    <td className="px-4 py-3 font-medium text-white">{item.fullName}</td>
                    <td className="px-4 py-3 text-slate-300">{item.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-cyan-400/20 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                        {item.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(item.createdAtUtc).toLocaleDateString()}
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      Abhi koi user visible nahin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

