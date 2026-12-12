import React from "react";
import { getAdminSession } from "@/lib/auth";
import { isReadOnlyFilesystem } from "@/lib/runtime-paths";
import { Navbar } from "@/components/Navbar";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin CMS | Amit Kumar Portfolio",
  description: "Manage projects, campaigns, case studies, blog posts, and profile data.",
};

export default async function AdminPage() {
  const [session, readOnlyRuntime] = await Promise.all([
    getAdminSession(),
    isReadOnlyFilesystem(),
  ]);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AdminDashboardClient
          initialSession={session}
          readOnlyRuntime={readOnlyRuntime}
        />
      </main>
    </div>
  );
}
