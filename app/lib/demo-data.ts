import data from "@/demodata.json";

// Keep the supplied historical data intact; all demo summaries use its latest day.
export const demoDate = data.transactions.reduce((latest, t) => t.date > latest ? t.date : latest, "");
const month = demoDate.slice(0, 7);
const currency = "USD";
const categories = [...new Set(data.transactions.map((t) => t.category))].map((name, i) => ({
  id: `demo-category-${i}`, name,
  color: data.budgets.find((b) => b.category === name)?.theme ?? "#597c7c",
}));
const accounts = [{ id: "demo-account", name: "Demo account", type: "checking", balance: data.balance.current, currency, isLiability: false }];
const transactions = data.transactions.map((t, i) => ({
  id: `demo-transaction-${i}`, description: t.name, amount: Math.abs(t.amount),
  type: t.amount < 0 ? "expense" : "income", date: t.date,
  category: t.category, categoryId: categories.find((c) => c.name === t.category)!.id,
  categoryColor: categories.find((c) => c.name === t.category)!.color,
  account: accounts[0].name, avatar: t.avatar.split("/").pop(),
}));
const budgets = data.budgets.map((b, i) => {
  const spending = transactions.filter((t) => t.type === "expense" && t.category === b.category && t.date.startsWith(month));
  const spent = spending.reduce((sum, t) => sum + t.amount, 0);
  return { id: `demo-budget-${i}`, name: b.category, color: b.theme, amount: b.maximum, spent,
    remaining: b.maximum - spent, percentage: spent / b.maximum * 100, latestSpending: spending.slice(0, 3) };
});
const pots = data.pots.map((p, i) => ({ id: `demo-pot-${i}`, name: p.name, targetAmount: p.target, saved: p.total, color: p.theme }));
// One bill per recurring recipient, using their latest occurrence in the JSON.
const recurring = data.transactions.filter((t) => t.recurring && t.amount < 0);
const bills = [...new Set(recurring.map((t) => t.name))].map((name, i) => {
  const latest = recurring.filter((t) => t.name === name).sort((a, b) => b.date.localeCompare(a.date))[0];
  return { id: `demo-bill-${i}`, name, amount: Math.abs(latest.amount), dueDay: new Date(latest.date).getUTCDate(),
    category: latest.category, categoryId: categories.find((c) => c.name === latest.category)!.id,
    account: accounts[0].name, accountId: accounts[0].id, active: true, autoCreate: false,
    lastPaidDate: latest.date.startsWith(month) ? latest.date : null, nextDueDate: null };
});
const today = new Date(demoDate).getUTCDate();
const unpaid = bills.filter((b) => !b.lastPaidDate);
const total = (items: { amount: number }[]) => items.reduce((sum, item) => sum + item.amount, 0);
const recurringBills = {
  paid: total(bills.filter((b) => b.lastPaidDate)), upcoming: total(unpaid),
  dueSoon: total(unpaid.filter((b) => b.dueDay >= today && b.dueDay <= today + 7)),
};

export function getDemoData(path: string): unknown {
  const url = new URL(path, "https://demo.local");
  switch (url.pathname) {
    case "/users/me": return { user: { name: "Demo User", email: "demo@example.com", currency, active: true } };
    case "/accounts": return { currency, accounts };
    case "/categories": return { categories };
    case "/pots": return { currency, pots };
    case "/bills": return { currency, bills };
    case "/budgets": return { currency, month: Number(month.slice(5)), year: Number(month.slice(0, 4)), budgets, totalBudgeted: total(budgets), totalSpent: budgets.reduce((sum, b) => sum + b.spent, 0) };
    case "/overview": return { currency, totalBalance: data.balance.current, income: data.balance.income, expenses: data.balance.expenses,
      accounts, potsTotal: pots.reduce((sum, p) => sum + p.saved, 0), potsPreview: pots.slice(0, 4), budgetSummary: budgets,
      recurringBills, recentTransactions: transactions.slice(0, 5) };
    case "/transactions": {
      const search = (url.searchParams.get("search") ?? "").toLowerCase();
      const categoryId = url.searchParams.get("categoryId");
      const sort = url.searchParams.get("sort");
      const filtered = transactions.filter((t) => t.description.toLowerCase().includes(search) && (!categoryId || t.categoryId === categoryId));
      filtered.sort((a, b) => sort === "highest" ? b.amount - a.amount : sort === "lowest" ? a.amount - b.amount
        : sort === "az" ? a.description.localeCompare(b.description) : sort === "za" ? b.description.localeCompare(a.description)
        : sort === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
      const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 10));
      return { currency, transactions: filtered.slice((page - 1) * limit, page * limit), total: filtered.length, page };
    }
    default: throw new Error(`Unsupported demo page: ${url.pathname}`);
  }
}
