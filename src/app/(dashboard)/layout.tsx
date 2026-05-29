import {
  DashboardHeader,
  DashboardSidebar,
} from "@/components/dashboard/layout";
import { NotificationsProvider } from "@/components/providers/notifications-provider";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <NotificationsProvider>
      <div className="min-h-screen bg-[#09090b] text-zinc-100">
        <DashboardSidebar />
        <DashboardHeader />
        <main className="md:ml-64 pt-16 min-h-screen transition-all duration-200">
          <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </NotificationsProvider>
  );
}
