import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../src/contexts/AuthContext";
import { getTrips, getExpenses, setStorageUserId, deleteTrip } from "../../src/lib/storage";
import { calcTotalSpent, formatCurrency } from "../../src/lib/budget";
import AppBottomNav from "../../src/components/AppBottomNav";
import EmptyState from "../../src/components/EmptyState";
import { triplyColors } from "../../src/lib/triplyTheme";
import { Trip, Expense } from "../../src/types";

export default function AllTripsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [expenseMap, setExpenseMap] = useState<Record<string, Expense[]>>({});

  useFocusEffect(useCallback(() => {
    async function load() {
      if (!user) return;
      setStorageUserId(user.uid);
      const all = await getTrips();
      setTrips(all);
      const map: Record<string, Expense[]> = {};
      await Promise.all(all.map(async (t) => { map[t.id] = await getExpenses(t.id); }));
      setExpenseMap(map);
    }
    load();
  }, [user]));

  function handleNav(key: string) {
    if (key === "home") router.replace("/(app)/trips");
    if (key === "budget") router.replace("/(app)/budget");
    if (key === "profile") router.replace("/(app)/profile");
    if (key === "add") router.push("/(app)/trips/new");
  }

  function handleDelete(id: string, title: string) {
    Alert.alert("Delete trip", `Delete "${title}"? All expenses, activities and checklist items will be removed.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive", onPress: async () => {
          await deleteTrip(id);
          setTrips((prev) => prev.filter((t) => t.id !== id));
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: triplyColors.sea }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.heading}>My Trips</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/(app)/trips/new")} activeOpacity={0.82}>
            <Text style={styles.addBtnText}>+ New trip</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={trips}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          ListEmptyComponent={
            <EmptyState
              title="No trips yet"
              description="Create your first trip to start planning and tracking your budget."
              action={
                <TouchableOpacity style={styles.createBtn} onPress={() => router.push("/(app)/trips/new")} activeOpacity={0.88}>
                  <Text style={styles.createBtnText}>Create your first trip</Text>
                </TouchableOpacity>
              }
            />
          }
          renderItem={({ item: t }) => {
            const spent = calcTotalSpent(expenseMap[t.id] ?? []);
            const remaining = Math.max(t.budget - spent, 0);
            const pct = t.budget > 0 ? Math.min(spent / t.budget, 1) : 0;
            return (
              <TouchableOpacity style={styles.card} onPress={() => router.push(`/(app)/trips/${t.id}`)} activeOpacity={0.82}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{t.title}</Text>
                    <Text style={styles.cardDest} numberOfLines={1}>📍 {t.destination || "—"}</Text>
                  </View>
                  <TouchableOpacity style={styles.editBtn} onPress={() => router.push(`/(app)/trips/${t.id}/edit`)} activeOpacity={0.78}>
                    <Text style={styles.editBtnText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(t.id, t.title)} activeOpacity={0.78}>
                    <Text style={styles.deleteBtnText}>🗑</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${pct * 100}%` as any, backgroundColor: pct > 0.85 ? "#e15b4f" : triplyColors.teal }]} />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardMeta}>Spent: <Text style={{ color: "#e15b4f", fontWeight: "800" }}>{formatCurrency(spent, t.currency)}</Text></Text>
                  <Text style={styles.cardMeta}>Remaining: <Text style={{ color: triplyColors.teal, fontWeight: "800" }}>{formatCurrency(remaining, t.currency)}</Text></Text>
                </View>
                <View style={styles.dateRow}>
                  <Text style={styles.dateText}>🗓 {t.startDate} → {t.endDate}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>

      <AppBottomNav
        active="trips"
        items={[
          { key: "home", label: "Home", onPress: () => handleNav("home") },
          { key: "trips", label: "Trips" },
          { key: "add", label: "Add", onPress: () => handleNav("add") },
          { key: "budget", label: "Budget", onPress: () => handleNav("budget") },
          { key: "profile", label: "Profile", onPress: () => handleNav("profile") },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  heading: { fontSize: 20, fontWeight: "900", color: triplyColors.ink },
  addBtn: { backgroundColor: triplyColors.teal, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  list: { padding: 18, paddingBottom: 120 },
  card: { backgroundColor: triplyColors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: triplyColors.border },
  cardTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12, gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: "900", color: triplyColors.ink, marginBottom: 2 },
  cardDest: { fontSize: 12, color: triplyColors.muted, fontWeight: "600" },
  editBtn: { padding: 6 },
  editBtnText: { fontSize: 16 },
  deleteBtn: { padding: 6 },
  deleteBtnText: { fontSize: 16 },
  barBg: { height: 6, borderRadius: 999, backgroundColor: triplyColors.sea, overflow: "hidden", marginBottom: 10 },
  barFill: { height: 6, borderRadius: 999 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  cardMeta: { fontSize: 12, color: triplyColors.muted, fontWeight: "600" },
  dateRow: { borderTopWidth: 1, borderColor: triplyColors.border, paddingTop: 8 },
  dateText: { fontSize: 11, color: triplyColors.muted, fontWeight: "600" },
  createBtn: { backgroundColor: triplyColors.teal, borderRadius: 16, paddingHorizontal: 22, paddingVertical: 14 },
  createBtnText: { color: "#fff", fontWeight: "900", fontSize: 15 },
});
