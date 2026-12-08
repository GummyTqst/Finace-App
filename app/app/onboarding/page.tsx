import OnboardingForm from "@/components/onboarding/onboarding-form";
import { apiFetch } from "@/lib/api";
import { redirect } from "next/navigation";

export default async function OnboardingPage() {
    let hasAccounts = false;
    try {
        const accounts = await apiFetch<{
            accounts: { id: string }[];
        }>("/accounts")

        hasAccounts = accounts.accounts.length > 0;
    } catch {
        redirect("/login");
    }

    if (hasAccounts) redirect("/");
    return <OnboardingForm />;
}
