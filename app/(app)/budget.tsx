import React, { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../src/contexts/AuthContext";
import { getTrips, getExpenses, setStorageUserId } from "../../src/lib/storage";
import { calcTotalSpent, formatCurrency } from "../../src/lib/budget";
import AppBottomNav from "../../src/components/AppBottomNav";
import { triplyColors } from "../../src/lib/triplyTheme";
import { Trip, Expense } from "../../src/types";

export default function BudgetScreen() {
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

  const totalBudget = trips.reduce((s, t) => s + t.budget, 0);
  const totalSpent = trips.reduce((s, t) => s + calcTotalSpent(expenseMap[t.id] ?? []), 0);
  const totalRemaining = Math.max(totalBudget - totalSpent, 0);
  const displayCurrency = trips[0]?.currency ?? "USD";

  function handleNav(key: string) {
    if (key === "home") router.replace("/(app)/trips");
    if (key === "trips") router.replace("/(app)/alltrips");
    if (key === "profile") router.replace("/(app)/profile");
    if (key === "add") router.push("/(app)/trips/new");
  }

  return (
    <View style={{ flex: 1, backgroundColor: triplyColors.sea }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.heading}>Budget Overview</Text>
        </View>

        {/* Summary card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Remaining</Text>
          <Text style={styles.summaryValue}>{formatCurrency(totalRemaining, displayCurrency)}</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryItemValue}>{formatCurrency(totalBudget, displayCurrency)}</Text>
              <Text style={styles.summaryItemLabel}>Total Budget</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryItemValue, { color: "#e15b4f" }]}>{formatCurrency(totalSpent, displayCurrency)}</Text>
              <Text style={styles.summaryItemLabel}>Total Spent</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Per trip</Text>

        <FlatList
          data={trips}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No trips yet. Create one to track your budget.</Text>
            </View>
          }
          renderItem={({ item: t }) => {
            const spent = calcTotalSpent(expenseMap[t.id] ?? []);
            const remaining = Math.max(t.budget - spent, 0);
            const pct = t.budget > 0 ? Math.min(spent / t.budget, 1) : 0;
            return (
              <TouchableOpacity style={styles.card} onPress={() => router.push(`/(app)/trips/${t.id}`)} activeOpacity={0.82}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{t.title}</Text>
                  <Text style={styles.cardRemaining}>{formatCurrency(remaining, t.currency)} left</Text>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${pct * 100}%` as any, backgroundColor: pct > 0.85 ? "#e15b4f" : triplyColors.teal }]} />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardMeta}>Spent: {formatCurrency(spent, t.currency)}</Text>
                  <Text style={styles.cardMeta}>Budget: {formatCurrency(t.budget, t.currency)}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>

      <AppBottomNav
        active="budget"
        items={[
          { key: "home", label: "Home", onPress: () => handleNav("home") },
          { key: "trips", label: "Trips", onPress: () => handleNav("trips") },
          { key: "add", label: "Add", onPress: () => handleNav("add") },
          { key: "budget", label: "Budget", onPress: () => handleNav("budget") },
          { key: "profile", label: "Profile", onPress: () => handleNav("profile") },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingVertical: 16, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  heading: { fontSize: 20, fontWeight: "900", color: triplyColors.ink },
  summaryCard: { margin: 18, borderRadius: 24, backgroundColor: triplyColors.teal, padding: 20 },
  summaryLabel: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  summaryValue: { color: "#fff", fontSize: 32, fontWeight: "900", marginTop: 4, marginBottom: 16 },
  summaryRow: { flexDirection: "row", alignItems: "center" },
  summaryItem: { flex: 1 },
  summaryItemValue: { color: "#fff", fontSize: 16, fontWeight: "900" },
  summaryItemLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: "800", marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: "rgba(255,255,255,0.3)", marginHorizontal: 16 },
  sectionTitle: { paddingHorizontal: 18, fontSize: 15, fontWeight: "900", color: triplyColors.ink, marginBottom: 10 },
  list: { paddingHorizontal: 18, paddingBottom: 120, gap: 12 },
  card: { backgroundColor: triplyColors.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: triplyColors.border },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: "800", color: triplyColors.ink, flex: 1, marginRight: 8 },
  cardRemaining: { fontSize: 13, fontWeight: "800", color: triplyColors.teal },
  barBg: { height: 6, borderRadius: 999, backgroundColor: triplyColors.sea, overflow: "hidden", marginBottom: 10 },
  barFill: { height: 6, borderRadius: 999 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between" },
  cardMeta: { fontSize: 12, color: triplyColors.muted, fontWeight: "700" },
  empty: { paddingVertical: 40, alignItems: "center" },
  emptyText: { color: triplyColors.muted, fontSize: 14, textAlign: "center" },
});
