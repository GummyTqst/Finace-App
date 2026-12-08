import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import SettingsTab from "@/components/settings/settings-tabs";
import { BalanceSettings, DeleteAccountSettings, PasswordSettings, ProfileSettings } from "@/components/settings/settings-forms";

type Profile = { user: { name: string; email: string; currency: string } };
type Account = { id: string; name: string; balance: number; isLiability: boolean };

export default async function SettingsPage() {
  let data: Profile;
  let accounts: Account[];
  try {
    const [profile, finances] = await Promise.all([
      apiFetch<Profile>("/users/me"),
      apiFetch<{ accounts: Account[] }>("/accounts"),
    ]);
    data = profile;
    accounts = finances.accounts;
  } catch { redirect("/login"); }
  const balance = accounts.filter((account) => !account.isLiability).reduce((sum, account) => sum + account.balance, 0);

  return <div className="max-w-3xl space-y-400">
    <header><h1 className="text-2xl font-bold text-grey-900">Settings</h1><p className="text-sm text-grey-500">Manage your profile, finances, and account security.</p></header>
    <SettingsTab tabs={[
      { id: "profile", label: "Profile", content: <ProfileSettings {...data.user} /> },
      { id: "finances", label: "Finances", content: <div className="space-y-400"><div className="flex flex-wrap items-start justify-between gap-300 rounded-xl bg-grey-100 p-300"><div><h2 className="font-bold text-grey-900">Total balance</h2><p className="mt-100 text-sm text-grey-500">Available across your accounts.</p></div><strong className="text-xl text-grey-900">{formatCurrency(balance, data.user.currency)}</strong></div><BalanceSettings accounts={accounts} /></div> },
      { id: "security", label: "Security", content: <PasswordSettings /> },
      { id: "danger", label: "Danger zone", content: <DeleteAccountSettings /> },
    ]} />
  </div>;
}
