import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import Sidebar from "@/components/sidebar";
import { apiFetch } from "@/lib/api";
import { DemoProvider } from "@/components/demo/demo-provider";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const demo = cookieStore.get("demo")?.value === "true";

  // Show the dashboard only when logged in
  if (!demo && !cookieStore.has("token")) {
    redirect("/login");
  }

  const [accounts, profile] = await Promise.all([
    apiFetch<{
      accounts: { id: string }[];
    }>("/accounts"),
    apiFetch<{
      user: { name: string; email: string };
    }>("/users/me"),
  ]);

  if (accounts.accounts.length === 0) {
    redirect("/onboarding");
  }

  return (
    <DemoProvider value={demo}>
    <div className="flex h-dvh overflow-hidden bg-beige-100">
      <Sidebar user={profile.user} />
      <main className="flex-1 overflow-y-auto px-400 py-500 pb-1000 sm:px-1000 sm:py-800">
        {demo && <div className="mb-400 flex flex-wrap items-center justify-between gap-200 rounded-xl bg-white p-300 text-sm text-grey-900">
          <p>Demo mode · Read-only sample data from August 2024</p>
          <form action="/demo" method="post"><button className="font-bold text-green" type="submit">Exit demo</button></form>
        </div>}
        {children}
      </main>
    </div>
    </DemoProvider>
  );
}
