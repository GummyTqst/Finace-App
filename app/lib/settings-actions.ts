"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch } from "./api";

export type SettingsState = { error?: string; success?: string };

function text(form: FormData, name: string) { return String(form.get(name) ?? ""); }
function message(error: unknown) {
  if (error instanceof Error) {
    try { const body = JSON.parse(error.message.replace(/^API \d+: /, "")); if (typeof body.error === "string") return body.error; } catch { /* Network errors use a safe fallback. */ }
    if (error.message.startsWith("Demo mode")) return error.message;
  }
  return "Could not save your changes. Please try again.";
}

export async function saveSettings(_previous: SettingsState, form: FormData): Promise<SettingsState> {
  const action = text(form, "action");
  try {
    switch (action) {
      case "profile":
        await apiFetch("/users/me/profile", { method: "PATCH", body: JSON.stringify({ name: text(form, "name").trim(), email: text(form, "email").trim(), currentPassword: text(form, "currentPassword") }) });
        break;
      case "currency":
        await apiFetch("/users/me", { method: "PATCH", body: JSON.stringify({ currency: text(form, "currency") }) });
        break;
      case "deposit":
        await apiFetch("/accounts", { method: "PATCH", body: JSON.stringify({ action: "deposit", id: text(form, "accountId"), amount: text(form, "amount") }) });
        break;
      case "password":
        if (text(form, "password") !== text(form, "confirmPassword")) return { error: "The new passwords do not match." };
        await apiFetch("/users/me/password", { method: "PATCH", body: JSON.stringify({ currentPassword: text(form, "currentPassword"), password: text(form, "password") }) });
        break;
      case "delete":
        await apiFetch("/users/me", { method: "DELETE", body: JSON.stringify({ password: text(form, "password"), confirmation: text(form, "confirmation") }) });
        break;
      default: return { error: "Unknown settings action." };
    }
  } catch (error) { return { error: message(error) }; }

  if (action === "delete" || action === "password") {
    const store = await cookies();
    for (const name of ["token", "refreshToken", "demo"]) store.delete(name);
    redirect(action === "delete" ? "/welcome" : "/login");
  }
  revalidatePath("/", "layout");
  return { success: action === "deposit" ? "Money added to your account." : "Changes saved." };
}
