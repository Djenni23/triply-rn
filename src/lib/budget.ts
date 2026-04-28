import { Expense, Activity, ChecklistItem } from "../types";

export function calcTotalSpent(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function calcBudgetRemaining(budget: number, expenses: Expense[]): number {
  return budget - calcTotalSpent(expenses);
}

export function calcBudgetPercent(budget: number, expenses: Expense[]): number {
  if (budget === 0) return 0;
  return Math.min((calcTotalSpent(expenses) / budget) * 100, 100);
}

export function filterActivitiesByStatus(activities: Activity[], status: Activity["status"]): Activity[] {
  return activities.filter((a) => a.status === status);
}

export function countCompletedChecklist(items: ChecklistItem[]): number {
  return items.filter((i) => i.completed).length;
}

export function formatCurrency(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
