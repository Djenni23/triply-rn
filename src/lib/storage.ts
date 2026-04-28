import AsyncStorage from "@react-native-async-storage/async-storage";
import { Trip, Activity, Expense, ChecklistItem } from "../types";

let _uid = "guest";
export function setStorageUserId(uid: string) { _uid = uid; }
function ns(key: string) { return `triply_${_uid}_${key}`; }
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

async function getJson<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(ns(key));
  return raw ? JSON.parse(raw) : [];
}

async function setJson<T>(key: string, data: T[]) {
  await AsyncStorage.setItem(ns(key), JSON.stringify(data));
}

// ─── Trips ────────────────────────────────────────────────────────────────────

export async function getTrips(): Promise<Trip[]> { return getJson("trips"); }

export async function getTripById(id: string): Promise<Trip | null> {
  const trips = await getTrips();
  return trips.find((t) => t.id === id) ?? null;
}

export async function saveTrip(data: Omit<Trip, "id" | "createdAt">): Promise<Trip> {
  const trips = await getTrips();
  const trip: Trip = { ...data, id: genId(), createdAt: new Date().toISOString() };
  await setJson("trips", [...trips, trip]);
  return trip;
}

export async function updateTrip(id: string, data: Partial<Omit<Trip, "id" | "createdAt">>): Promise<void> {
  const trips = (await getTrips()).map((t) => t.id === id ? { ...t, ...data } : t);
  await setJson("trips", trips);
}

export async function deleteTrip(id: string): Promise<void> {
  await setJson("trips", (await getTrips()).filter((t) => t.id !== id));
  await AsyncStorage.removeItem(ns(`activities_${id}`));
  await AsyncStorage.removeItem(ns(`expenses_${id}`));
  await AsyncStorage.removeItem(ns(`checklist_${id}`));
}

// ─── Activities ───────────────────────────────────────────────────────────────

export async function getActivities(tripId: string): Promise<Activity[]> { return getJson(`activities_${tripId}`); }

export async function saveActivity(data: Omit<Activity, "id">): Promise<Activity> {
  const list = await getActivities(data.tripId);
  const item: Activity = { ...data, id: genId() };
  await setJson(`activities_${data.tripId}`, [...list, item]);
  return item;
}

export async function updateActivity(tripId: string, id: string, data: Partial<Omit<Activity, "id" | "tripId">>): Promise<void> {
  await setJson(`activities_${tripId}`, (await getActivities(tripId)).map((a) => a.id === id ? { ...a, ...data } : a));
}

export async function deleteActivity(tripId: string, id: string): Promise<void> {
  await setJson(`activities_${tripId}`, (await getActivities(tripId)).filter((a) => a.id !== id));
}

// ─── Expenses ─────────────────────────────────────────────────────────────────

export async function getExpenses(tripId: string): Promise<Expense[]> { return getJson(`expenses_${tripId}`); }

export async function saveExpense(data: Omit<Expense, "id">): Promise<Expense> {
  const list = await getExpenses(data.tripId);
  const item: Expense = { ...data, id: genId() };
  await setJson(`expenses_${data.tripId}`, [...list, item]);
  return item;
}

export async function updateExpense(tripId: string, id: string, data: Partial<Omit<Expense, "id" | "tripId">>): Promise<void> {
  await setJson(`expenses_${tripId}`, (await getExpenses(tripId)).map((e) => e.id === id ? { ...e, ...data } : e));
}

export async function deleteExpense(tripId: string, id: string): Promise<void> {
  await setJson(`expenses_${tripId}`, (await getExpenses(tripId)).filter((e) => e.id !== id));
}

// ─── Checklist ────────────────────────────────────────────────────────────────

export async function getChecklist(tripId: string): Promise<ChecklistItem[]> { return getJson(`checklist_${tripId}`); }

export async function saveChecklistItem(data: Omit<ChecklistItem, "id">): Promise<ChecklistItem> {
  const list = await getChecklist(data.tripId);
  const item: ChecklistItem = { ...data, id: genId() };
  await setJson(`checklist_${data.tripId}`, [...list, item]);
  return item;
}

export async function updateChecklistItem(tripId: string, id: string, data: Partial<Omit<ChecklistItem, "id" | "tripId">>): Promise<void> {
  await setJson(`checklist_${tripId}`, (await getChecklist(tripId)).map((i) => i.id === id ? { ...i, ...data } : i));
}

export async function deleteChecklistItem(tripId: string, id: string): Promise<void> {
  await setJson(`checklist_${tripId}`, (await getChecklist(tripId)).filter((i) => i.id !== id));
}
