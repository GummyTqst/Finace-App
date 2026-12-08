"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveSettings, type SettingsState } from "@/lib/settings-actions";
import { useDemo } from "@/components/demo/demo-provider";

function SettingsForm({ action, label, children, danger = false }: { action: string; label: string; children: ReactNode; danger?: boolean }) {
  const [state, submit, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  const demo = useDemo();
  return <form action={submit} className="space-y-300">
    <fieldset disabled={demo || pending} className="min-w-0 space-y-300 border-0 p-0">
      <input type="hidden" name="action" value={action} />
      {children}
      <button type="submit" disabled={demo || pending} className={`${danger ? "rounded-lg bg-red px-400 py-300 font-bold text-white" : "button"} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? "Saving…" : label}</button>
    </fieldset>
    {state.error && <p role="alert" className="rounded-lg bg-red/10 p-300 text-sm text-red">{state.error}</p>}
    {state.success && <p role="status" className="rounded-lg bg-green/10 p-300 text-sm text-green">{state.success}</p>}
  </form>;
}
function Field({ label, name, type = "text", value, required = true, autoComplete }: { label: string; name: string; type?: string; value?: string; required?: boolean; autoComplete?: string }) {
  return <label className="block"><span className="mb-100 block text-sm font-bold text-grey-500">{label}</span><input name={name} type={type} defaultValue={value} required={required} autoComplete={autoComplete} minLength={name === "password" || name === "confirmPassword" ? 8 : undefined} className="field pl-300" /></label>;
}
export function ProfileSettings({ name, email, currency }: { name: string; email: string; currency: string }) {
  return <div className="space-y-600">
    <div><h2 className="mb-300 text-lg font-bold">Account details</h2><SettingsForm action="profile" label="Save profile"><Field label="Name" name="name" value={name} autoComplete="name" /><Field label="Email" name="email" type="email" value={email} autoComplete="email" /><Field label="Current password (required when changing email)" name="currentPassword" type="password" required={false} autoComplete="current-password" /></SettingsForm></div>
    <div className="border-t border-beige-100 pt-400"><h2 className="mb-100 text-lg font-bold">Display currency</h2><p className="mb-300 text-sm text-grey-500">Changing currency converts your balances and financial amounts using the current exchange rate.</p><SettingsForm action="currency" label="Save currency"><label className="block"><span className="sr-only">Currency</span><select name="currency" defaultValue={currency} className="field pl-300">{["EUR", "USD", "GBP", "DKK", "SEK", "NOK"].map((code) => <option key={code}>{code}</option>)}</select></label></SettingsForm></div>
  </div>;
}
export function BalanceSettings({ accounts }: { accounts: { id: string; name: string }[] }) {
  return <SettingsForm action="deposit" label="Add money"><label className="block"><span className="mb-100 block text-sm font-bold text-grey-500">Account</span><select name="accountId" required defaultValue={accounts[0]?.id ?? ""} className="field pl-300"><option value="" disabled>Select account</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label><label className="block"><span className="mb-100 block text-sm font-bold text-grey-500">Amount to add</span><input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" className="field pl-300" /></label></SettingsForm>;
}
export function PasswordSettings() {
  return <div><h2 className="text-lg font-bold">Change password</h2><p className="mb-400 mt-100 text-sm text-grey-500">Use at least 8 characters. After saving, sign in again with your new password.</p><SettingsForm action="password" label="Update password"><Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" /><Field label="New password" name="password" type="password" autoComplete="new-password" /><Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" /></SettingsForm></div>;
}
export function DeleteAccountSettings() {
  const [confirming, setConfirming] = useState(false);
  const demo = useDemo();
  return <div className="rounded-xl border border-red/20 bg-red/5 p-400"><h2 className="text-lg font-bold text-red">Delete account</h2><p className="mb-400 mt-100 text-sm text-grey-500">Permanently delete your profile, accounts, transactions, budgets, pots, and recurring bills. This cannot be undone.</p>
    {confirming ? <><SettingsForm action="delete" label="Permanently delete my account" danger><Field label="Your password" name="password" type="password" autoComplete="current-password" /><Field label="Type DELETE to confirm" name="confirmation" /></SettingsForm><button type="button" className="mt-300 text-sm font-bold text-grey-500" onClick={() => setConfirming(false)}>Cancel</button></> : <button disabled={demo} type="button" className="rounded-lg bg-red px-400 py-300 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" onClick={() => setConfirming(true)}>Delete account</button>}
  </div>;
}
