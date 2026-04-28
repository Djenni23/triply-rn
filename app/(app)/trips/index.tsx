import React, { useState, useCallback, useMemo } from "react";
import { ImageBackground, View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../../src/contexts/AuthContext";
import { getTrips, getExpenses, getActivities, getChecklist, setStorageUserId } from "../../../src/lib/storage";
import AppBottomNav from "../../../src/components/AppBottomNav";
import TripCard from "../../../src/components/TripCard";
import EmptyState from "../../../src/components/EmptyState";
import { calcTotalSpent, formatCurrency, getDaysUntil } from "../../../src/lib/budget";
import { TRIPLY_HERO_IMAGE, triplyColors } from "../../../src/lib/triplyTheme";
import { Trip, Expense, Activity, ChecklistItem } from "../../../src/types";

export default function TripsScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [expenseMap, setExpenseMap] = useState<Record<string, Expense[]>>({});
  const [activityMap, setActivityMap] = useState<Record<string, Activity[]>>({});
  const [checklistMap, setChecklistMap] = useState<Record<string, ChecklistItem[]>>({});

  const load = useCallback(async () => {
    if (!user) return;
    setStorageUserId(user.uid);
    const all = await getTrips();
    setTrips(all);
    const expenses: Record<string, Expense[]> = {};
    const activities: Record<string, Activity[]> = {};
    const checklists: Record<string, ChecklistItem[]> = {};
    await Promise.all(all.map(async (t) => {
      const [tripExpenses, tripActivities, tripChecklist] = await Promise.all([
        getExpenses(t.id),
        getActivities(t.id),
        getChecklist(t.id),
      ]);
      expenses[t.id] = tripExpenses;
      activities[t.id] = tripActivities;
      checklists[t.id] = tripChecklist;
    }));
    setExpenseMap(expenses);
    setActivityMap(activities);
    setChecklistMap(checklists);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function handleSignOut() {
    Alert.alert("Sign out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => signOut().then(() => router.replace("/(auth)/login")) },
    ]);
  }

  const firstName = user?.displayName?.split(" ")[0] || "traveler";
  const initials = user?.displayName
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "T";
  const totalBudget = useMemo(() => trips.reduce((sum, trip) => sum + trip.budget, 0), [trips]);
  const totalSpent = useMemo(() => trips.reduce((sum, trip) => sum + calcTotalSpent(expenseMap[trip.id] ?? []), 0), [expenseMap, trips]);
  const remainingBudget = Math.max(totalBudget - totalSpent, 0);
  const upcomingTrips = trips.filter((trip) => getDaysUntil(trip.startDate) >= 0).length;
  const displayCurrency = trips[0]?.currency ?? "USD";
  const plannedActivities = trips.reduce(
    (sum, trip) => sum + (activityMap[trip.id] ?? []).filter((activity) => activity.status !== "cancelled").length,
    0
  );
  const checklistItems = trips.flatMap((trip) => checklistMap[trip.id] ?? []);
  const checklistDone = checklistItems.filter((item) => item.completed).length;
  const formatAmount = (amount: number) => formatCurrency(amount, displayCurrency);

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <FlatList
          data={trips}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          ListHeaderComponent={
            <View>
              <View style={styles.topBar}>
                <View>
                  <Text style={styles.eyebrow}>Welcome back, {firstName}</Text>
                  <Text style={styles.heading}>My travel budget</Text>
                </View>
                <TouchableOpacity style={styles.avatar} onPress={() => router.push("/(app)/profile")} activeOpacity={0.78}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </TouchableOpacity>
              </View>

              <ImageBackground source={{ uri: TRIPLY_HERO_IMAGE }} style={styles.heroCard} imageStyle={styles.heroImage}>
                <View style={styles.heroShade} />
                <View style={styles.heroContent}>
                  <View style={styles.heroPill}>
                    <Text style={styles.heroPillText}>Travel expense tracker</Text>
                  </View>
                  <Text style={styles.heroTitle}>Plan, spend, and stay ready.</Text>
                  <Text style={styles.heroText}>Budgets, real expenses, activities and checklist in one place.</Text>
                  <TouchableOpacity style={styles.heroButton} onPress={() => router.push("/(app)/trips/new")} activeOpacity={0.88}>
                    <Text style={styles.heroButtonText}>New trip</Text>
                  </TouchableOpacity>
                </View>
              </ImageBackground>

              <View style={styles.budgetPanel}>
                <View>
                  <Text style={styles.panelLabel}>Remaining balance</Text>
                  <Text style={styles.panelValue} numberOfLines={1}>{formatAmount(remainingBudget)}</Text>
                </View>
                <View style={styles.panelGrid}>
                  <Metric label="Budget" value={formatAmount(totalBudget)} />
                  <Metric label="Spent" value={formatAmount(totalSpent)} />
                </View>
              </View>

              <View style={{ height: 18 }} />
              <View style={styles.chipsRow}>
                <InfoChip label="Trips" value={String(trips.length)} />
                <InfoChip label="Activities" value={String(plannedActivities)} />
                <InfoChip label="Checklist" value={`${checklistDone}/${checklistItems.length}`} />
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent trips</Text>
                {trips.length > 0 && (
                  <TouchableOpacity onPress={() => router.push("/(app)/trips/new")} activeOpacity={0.78}>
                    <Text style={styles.sectionAction}>New trip</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              title="No trips yet"
              description="Create your first trip, set a budget, plan activities, then track real expenses while traveling."
              action={
                <TouchableOpacity style={styles.createBtn} onPress={() => router.push("/(app)/trips/new")} activeOpacity={0.88}>
                  <Text style={styles.createBtnText}>Create your first trip</Text>
                </TouchableOpacity>
              }
            />
          }
          renderItem={({ item, index }) => (
            <TripCard trip={item} expenses={expenseMap[item.id] ?? []} index={index} />
          )}
        />
      </SafeAreaView>
      <AppBottomNav
        active="home"
        items={[
          { key: "home", label: "Home" },
          { key: "trips", label: "Trips", onPress: () => router.push("/(app)/alltrips") },
          { key: "add", label: "Add", onPress: () => router.push("/(app)/trips/new") },
          { key: "budget", label: "Budget", onPress: () => router.push("/(app)/budget") },
          { key: "profile", label: "Profile", onPress: () => router.push("/(app)/profile") },
        ]}
      />
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoChip}>
      <Text style={styles.infoChipValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.infoChipLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#eef8f5" },
  safe: { flex: 1, backgroundColor: triplyColors.sea },
  list: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 126 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  eyebrow: { color: triplyColors.teal, fontSize: 12, fontWeight: "900", marginBottom: 3 },
  heading: { color: triplyColors.ink, fontSize: 23, lineHeight: 28, fontWeight: "900", letterSpacing: 0 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: triplyColors.white,
    shadowColor: "#053f3c",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  avatarText: { color: triplyColors.teal, fontSize: 13, fontWeight: "900" },
  heroCard: {
    height: 226,
    borderRadius: 32,
    backgroundColor: triplyColors.ink,
    overflow: "hidden",
    shadowColor: "#053f3c",
    shadowOpacity: 0.16,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  heroImage: { borderRadius: 32 },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,38,34,0.34)" },
  heroContent: { flex: 1, padding: 20, justifyContent: "flex-end" },
  heroPill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginBottom: 10,
  },
  heroPillText: { color: triplyColors.white, fontSize: 11, fontWeight: "900" },
  heroTitle: { maxWidth: 260, color: "#ffffff", fontSize: 27, lineHeight: 33, fontWeight: "900", letterSpacing: 0 },
  heroText: { maxWidth: 275, color: "rgba(255,255,255,0.82)", fontSize: 13, lineHeight: 19, marginTop: 8 },
  heroButton: {
    alignSelf: "flex-start",
    minHeight: 44,
    borderRadius: 15,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: triplyColors.white,
    marginTop: 16,
  },
  heroButtonText: { color: triplyColors.teal, fontSize: 14, fontWeight: "900" },
  budgetPanel: {
    borderRadius: 24,
    backgroundColor: triplyColors.white,
    padding: 16,
    marginTop: -24,
    marginHorizontal: 14,
    borderWidth: 1,
    borderColor: triplyColors.border,
    shadowColor: "#053f3c",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  panelLabel: { color: triplyColors.muted, fontSize: 11, fontWeight: "900", textTransform: "uppercase", marginBottom: 4 },
  panelValue: { color: triplyColors.ink, fontSize: 26, lineHeight: 31, fontWeight: "900", letterSpacing: 0 },
  panelGrid: { flexDirection: "row", gap: 12, marginTop: 13 },
  metric: { flex: 1 },
  metricValue: { color: triplyColors.ink, fontSize: 15, fontWeight: "900" },
  metricLabel: { color: triplyColors.muted, fontSize: 11, fontWeight: "800", marginTop: 4 },
  chipsRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  infoChip: {
    flex: 1,
    minHeight: 62,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.72)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: triplyColors.border,
  },
  infoChipValue: { color: triplyColors.ink, fontSize: 18, lineHeight: 22, fontWeight: "900" },
  infoChipLabel: { color: triplyColors.muted, fontSize: 10, fontWeight: "900", marginTop: 3 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: 11 },
  sectionTitle: { color: triplyColors.ink, fontSize: 18, fontWeight: "900" },
  sectionAction: { color: triplyColors.teal, fontSize: 13, fontWeight: "900" },
  createBtn: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: triplyColors.teal,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnText: { color: triplyColors.white, fontWeight: "900", fontSize: 15 },
});
