"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { completeOnboarding } from "@/lib/finance-actions";
import { formatCurrency } from "@/lib/format";

const categoryOptions = [
  { name: "Entertainment", path: "M6 8h12l3 9-3 2-4-4h-4l-4 4-3-2 3-9ZM7 10v4m-2-2h4m7-1h.01M18 13h.01" },
  { name: "Bills", path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3 5h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12" },
  { name: "Groceries", path: "M5 7h14l1 14H4L5 7Zm3 0V6a4 4 0 0 1 8 0v1" },
  { name: "Dining Out", path: "M5 3v6m3-6v6M3 3v6a3 3 0 0 0 6 0M6 12v9M18 3c-4 3-4 8 0 9V3Zm0 9v9" },
  { name: "Transportation", path: "M4 16V5h12v11M4 9h12M6 19h.01M18 19h.01M3 16h18v5H3v-5Zm12 0 2-5h3l2 5" },
  { name: "Personal Care", path: "M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 1 10 8 16 7-6 13-11 8-16ZM5 12h4l2-4 3 8 2-4h3" },
  { name: "Education", path: "m2 9 10-6 10 6-10 6L2 9Zm4 3v6l6 3 6-3v-6m4-3v8" },
  { name: "Lifestyle", path: "m3 9 4-5h10l4 5-9 12L3 9Zm0 0h18M7 4l5 17 5-17" },
  { name: "Shopping", path: "M3 4h3l3 12h10l3-9H7M10 20h.01M18 20h.01" },
  { name: "General", path: "M12 4v16M4 12h16" },
  { name: "Salary", path: "M3 7h18v13H3V7Zm5 0V4h8v3M3 12h18m-11 0v3h4v-3" },
];
const defaults = categoryOptions.map((category) => category.name);
const steps = ["Account details", "Categories", "Financial overview"];

function Icon({ path }: { path: string }) {
  return <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}
function SetupCard({ title, description, icon, children }: { title: string; description: string; icon: string; children: ReactNode }) {
  return <section className="rounded-2xl border border-grey-300/50 bg-white p-500 shadow-sm sm:p-600">
    <div className="flex items-start gap-300"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-green/10 text-green"><Icon path={icon} /></span><div><h2 className="text-xl font-bold">{title}</h2><p className="mt-100 text-sm leading-relaxed text-grey-500">{description}</p></div></div>
    <div className="mt-500">{children}</div>
  </section>;
}

export default function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountName, setAccountName] = useState("Main account");
  const [accountType, setAccountType] = useState("checking");
  const [currency, setCurrency] = useState("EUR");
  const [openingBalance, setOpeningBalance] = useState("");
  const [categories, setCategories] = useState(defaults);
  function moveTo(next: number) { setError(""); setStep(next); }
  function toggleCategory(name: string) {
    setCategories((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  }
  async function finishOnboarding() {
    if (loading) return;
    setLoading(true); setError("");
    try {
      const result = await completeOnboarding({ account: { name: accountName.trim(), type: accountType, currency, openingBalance: Number(openingBalance || 0) }, categories });
      if (!result.success) { setError(result.error || "Could not complete setup. Please try again."); return; }
      router.replace("/"); router.refresh();
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 2 && !categories.length) { setError("Choose at least one category, or skip to use the defaults."); return; }
    if (step < 3) moveTo(step + 1); else void finishOnboarding();
  }

  return <main className="min-h-screen bg-beige-100 text-grey-900" style={{ backgroundImage: "linear-gradient(rgba(39,124,120,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(39,124,120,0.06) 1px, transparent 1px)", backgroundSize: "43px 43px" }}>
    <header className="border-b border-grey-300/30 bg-beige-100/90 px-400 py-400 sm:px-1000"><div className="mx-auto flex max-w-6xl items-center justify-between gap-300"><Link href="/welcome" className="text-3xl font-bold tracking-tight">Finace</Link><span className="text-sm text-grey-500">Let’s make it yours</span></div></header>
    <div className="mx-auto max-w-6xl px-400 py-600 sm:px-600 sm:py-800">
      <nav aria-label="Setup progress" className="mb-600 sm:mb-800"><ol className="flex items-center gap-200 sm:gap-400">{steps.map((name, i) => <li key={name} aria-current={step === i + 1 ? "step" : undefined} className="flex flex-1 items-center gap-200"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${step >= i + 1 ? "bg-green text-white" : "border border-grey-300 bg-white text-grey-500"}`}>{step > i + 1 ? "✓" : i + 1}</span><span className={`hidden text-sm sm:block ${step === i + 1 ? "font-bold" : "text-grey-500"}`}>{name}</span>{i < steps.length - 1 && <span className="h-px flex-1 bg-grey-300/60" />}</li>)}</ol></nav>
      <form onSubmit={submit}><fieldset disabled={loading} className="min-w-0 border-0 p-0">
        <div className="mb-500 flex items-center justify-between">
          {step > 1 ? <button type="button" onClick={() => moveTo(step - 1)} className="rounded-lg bg-green px-400 py-200 text-sm font-bold text-white hover:bg-grey-900">← Back</button> : <Link href="/proceed" className="rounded-lg bg-green px-400 py-200 text-sm font-bold text-white hover:bg-grey-900">← Back</Link>}
          {step === 2 && <button type="button" onClick={() => { setCategories(defaults); moveTo(3); }} className="button-secondary">Skip</button>}
        </div>
        <p className="mb-100 text-xs font-bold uppercase tracking-widest text-green">Step {step} of 3</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{step === 1 ? "Start with your first account" : step === 2 ? "Choose your categories" : "Your financial overview"}</h1>
        <p className="mb-600 mt-200 max-w-3xl leading-relaxed text-grey-500">{step === 1 ? "Give your account a name and choose your currency. This is where your financial journey begins." : step === 2 ? "Select the categories that fit your lifestyle. Use them to organize your transactions and create budgets later." : "Set your starting balance and check your details. You can update your account later from the dashboard."}</p>
        {step === 1 && <SetupCard title="Account details" description="Add an account you would like to track." icon="M3 21h18M5 21V9m5 12V9m4 12V9m5 12V9M2 6l10-4 10 4v3H2V6Z"><div className="grid gap-400 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="mb-100 block text-sm font-bold text-grey-500">Account name</span><input required maxLength={60} value={accountName} onChange={(e) => setAccountName(e.target.value)} className="field pl-300" placeholder="e.g. Main account" /></label>
          <label><span className="mb-100 block text-sm font-bold text-grey-500">Account type</span><select value={accountType} onChange={(e) => setAccountType(e.target.value)} className="field pl-300"><option value="checking">Checking account</option><option value="savings">Savings account</option><option value="cash">Cash</option></select></label>
          <label><span className="mb-100 block text-sm font-bold text-grey-500">Currency</span><select value={currency} onChange={(e) => setCurrency(e.target.value)} className="field pl-300">{["EUR", "USD", "GBP", "DKK", "SEK", "NOK"].map((code) => <option key={code}>{code}</option>)}</select></label>
        </div></SetupCard>}
        {step === 2 && <section aria-label="Categories"><div className="mb-400 flex items-center justify-between gap-200"><button type="button" onClick={() => setCategories(categories.length === defaults.length ? [] : defaults)} className="button-secondary">{categories.length === defaults.length ? "Deselect all" : "Select all"}</button><span className="text-sm text-grey-500" aria-live="polite">{categories.length} selected</span></div><div className="grid grid-cols-2 gap-300 sm:grid-cols-3 lg:grid-cols-5">{categoryOptions.map((category) => {
          const selected = categories.includes(category.name);
          return <button type="button" key={category.name} aria-pressed={selected} onClick={() => toggleCategory(category.name)} className={`relative flex min-h-40 flex-col items-center justify-center gap-300 rounded-2xl border-2 p-400 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green ${selected ? "border-green bg-white shadow-sm" : "border-grey-300/60 bg-white/70 text-grey-500 hover:border-green"}`}><span className={`grid h-14 w-14 place-items-center rounded-xl ${selected ? "bg-green/10 text-green" : "bg-beige-100"}`}><Icon path={category.path} /></span>{category.name}{selected && <span className="absolute right-200 top-200 grid h-5 w-5 place-items-center rounded-full bg-green text-xs text-white" aria-hidden="true">✓</span>}</button>;
        })}</div></section>}
        {step === 3 && <div className="space-y-400">
          <SetupCard title="Current balance" description="Enter the available balance in your new account." icon="M12 3v18m4-14H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H7"><label className="flex items-center gap-300 rounded-xl border border-grey-300 bg-beige-100/40 px-400 focus-within:border-green"><span className="text-sm font-bold text-grey-500">{currency}</span><input aria-label="Opening balance" type="number" min="0" step="0.01" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} placeholder="0.00" className="min-w-0 flex-1 bg-transparent py-400 text-2xl font-bold outline-none" /></label></SetupCard>
          <SetupCard title="Ready for your dashboard" description="Here’s how your account will be set up." icon="M5 12l4 4L19 6"><dl className="grid gap-400 text-sm sm:grid-cols-3"><div><dt className="text-grey-500">Account</dt><dd className="mt-100 break-words font-bold">{accountName}</dd><dd className="mt-100 capitalize text-grey-500">{accountType}</dd></div><div><dt className="text-grey-500">Starting balance</dt><dd className="mt-100 font-bold">{formatCurrency(Number(openingBalance || 0), currency)}</dd></div><div><dt className="text-grey-500">Categories</dt><dd className="mt-100 font-bold">{categories.length} selected</dd></div></dl><div className="mt-400 flex flex-wrap gap-100">{categories.map((name) => <span key={name} className="rounded-full bg-beige-100 px-200 py-100 text-xs text-grey-500">{name}</span>)}</div></SetupCard>
        </div>}
        {error && <p role="alert" className="mt-400 rounded-xl border border-red/20 bg-white p-300 text-sm text-red">{error}</p>}
        <div className="mt-600 flex flex-col-reverse justify-end gap-200 border-t border-grey-300/50 pt-400 sm:flex-row">{step > 1 && <button type="button" onClick={() => moveTo(step - 1)} className="button-secondary">Back</button>}<button type="submit" disabled={loading || (step === 1 && !accountName.trim()) || (step === 2 && !categories.length)} className="button min-w-40 disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Setting up your account…" : step === 3 ? "Complete setup" : "Continue →"}</button></div>
      </fieldset></form>
    </div>
  </main>;
}
