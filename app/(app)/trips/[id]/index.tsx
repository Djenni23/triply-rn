import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { getTripById, getActivities, getExpenses, getChecklist, deleteTrip, updateActivity, setStorageUserId } from "../../../../src/lib/storage";
import { formatDate, getDaysUntil, countCompletedChecklist } from "../../../../src/lib/budget";
import BudgetCard from "../../../../src/components/BudgetCard";
import StatCard from "../../../../src/components/StatCard";
import { Trip, Activity, Expense, ChecklistItem } from "../../../../src/types";
import { triplyColors } from "../../../../src/lib/triplyTheme";

const QUICK = [
  { label: "⚡ Activities", path: "activities" },
  { label: "💳 Expenses", path: "expenses" },
  { label: "✅ Checklist", path: "checklist" },
];

export default function TripDashboard() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  useFocusEffect(useCallback(() => {
    async function load() {
      if (user) setStorageUserId(user.uid);
      const t = await getTripById(id);
      if (!t) { router.replace("/(app)/trips"); return; }
      setTrip(t);
      setActivities(await getActivities(id));
      setExpenses(await getExpenses(id));
      setChecklist(await getChecklist(id));
    }
    load();
  }, [id, user]));

  async function handleDelete() {
    Alert.alert("Delete trip", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => { await deleteTrip(id); router.replace("/(app)/trips"); } },
    ]);
  }

  if (!trip) return null;

  const daysUntil = getDaysUntil(trip.startDate);
  const completed = countCompletedChecklist(checklist);
  const upcoming = activities.filter((a) => a.status === "planned").slice(0, 3);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/(app)/trips")} style={styles.backBtn}>
          <Text style={styles.backText}>← Trips</Text>
        </TouchableOpacity>
        <Text style={styles.heading} numberOfLines={1}>{trip.title}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => router.push(`/(app)/trips/${id}/edit`)} style={styles.iconBtn}>
            <Text>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
            <Text>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Info banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoEmoji}>{daysUntil > 0 ? "🗓️" : daysUntil === 0 ? "🛫" : "🌍"}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.destination}>📍 {trip.destination}</Text>
            <Text style={styles.dates}>🗓 {formatDate(trip.startDate)} – {formatDate(trip.endDate)}</Text>
          </View>
          <View style={[styles.badge, daysUntil > 0 ? styles.badgeBlue : daysUntil === 0 ? styles.badgeAmber : styles.badgeGreen]}>
            <Text style={styles.badgeText}>{daysUntil > 0 ? `${daysUntil}d away` : daysUntil === 0 ? "Today!" : "Ongoing"}</Text>
          </View>
        </View>

        {/* Budget */}
        <BudgetCard budget={trip.budget} currency={trip.currency} expenses={expenses} />

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard label="Activities" value={activities.length} sub={`${activities.filter(a => a.status === "done").length} done`} />
          <View style={{ width: 10 }} />
          <StatCard label="Expenses" value={expenses.length} sub="recorded" accent="amber" />
          <View style={{ width: 10 }} />
          <StatCard label="Checklist" value={`${completed}/${checklist.length}`} sub="ready" accent={completed === checklist.length && checklist.length > 0 ? "green" : "default"} />
        </View>

        {/* Quick nav */}
        <View style={styles.quickRow}>
          {QUICK.map(({ label, path }) => (
            <TouchableOpacity key={path} style={styles.quickBtn} activeOpacity={0.7} onPress={() => router.push(`/(app)/trips/${id}/${path}`)}>
              <Text style={styles.quickText}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Upcoming activities */}
        {upcoming.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>UPCOMING ACTIVITIES</Text>
              <TouchableOpacity onPress={() => router.push(`/(app)/trips/${id}/activities`)}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {upcoming.map((a) => (
              <View key={a.id} style={styles.activityItem}>
                <View style={styles.activityDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.activityName}>{a.name}</Text>
                  <Text style={styles.activityMeta}>{a.location} · {formatDate(a.date)}</Text>
                </View>
                <Text style={styles.activityPrice}>{trip.currency} {a.estimatedPrice}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent expenses */}
        {expenses.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>RECENT EXPENSES</Text>
              <TouchableOpacity onPress={() => router.push(`/(app)/trips/${id}/expenses`)}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {[...expenses].sort((a,b) => b.date.localeCompare(a.date)).slice(0,3).map((e) => (
              <View key={e.id} style={styles.expenseItem}>
                <Text style={styles.expenseTitle}>{e.title}</Text>
                <Text style={styles.expenseAmount}>-{trip.currency} {e.amount}</Text>
              </View>
            ))}
          </View>
        )}

        {trip.notes ? (
          <View style={styles.notesCard}>
            <Text style={styles.notesLabel}>📝 Notes</Text>
            <Text style={styles.notesText}>{trip.notes}</Text>
          </View>
        ) : null}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: triplyColors.sea },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  backBtn: { padding: 4 },
  backText: { color: triplyColors.teal, fontSize: 14, fontWeight: "600" },
  heading: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "700", color: triplyColors.ink },
  headerRight: { flexDirection: "row", gap: 4 },
  iconBtn: { padding: 6 },
  body: { paddingHorizontal: 20, paddingTop: 16, gap: 16 },
  infoBanner: { backgroundColor: triplyColors.white, borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: triplyColors.border },
  infoEmoji: { fontSize: 28 },
  destination: { fontSize: 13, color: triplyColors.muted, marginBottom: 2 },
  dates: { fontSize: 12, color: triplyColors.muted },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeBlue: { backgroundColor: triplyColors.tab },
  badgeAmber: { backgroundColor: "#fff3df" },
  badgeGreen: { backgroundColor: "#e5f8eb" },
  badgeText: { fontSize: 11, fontWeight: "700", color: triplyColors.teal },
  statsRow: { flexDirection: "row" },
  quickRow: { flexDirection: "row", gap: 8 },
  quickBtn: { flex: 1, backgroundColor: triplyColors.white, borderRadius: 16, padding: 12, alignItems: "center", borderWidth: 1, borderColor: triplyColors.border },
  quickText: { fontSize: 12, fontWeight: "600", color: triplyColors.ink },
  section: { backgroundColor: triplyColors.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: triplyColors.border },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 10, fontWeight: "700", color: triplyColors.muted, letterSpacing: 1 },
  seeAll: { fontSize: 12, color: triplyColors.teal, fontWeight: "600" },
  activityItem: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: triplyColors.teal },
  activityName: { fontSize: 13, fontWeight: "600", color: triplyColors.ink },
  activityMeta: { fontSize: 11, color: triplyColors.muted },
  activityPrice: { fontSize: 13, fontWeight: "700", color: triplyColors.teal },
  expenseItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderColor: triplyColors.field },
  expenseTitle: { fontSize: 13, color: triplyColors.ink, fontWeight: "500" },
  expenseAmount: { fontSize: 13, fontWeight: "700", color: "#e15b4f" },
  notesCard: { backgroundColor: triplyColors.tab, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: triplyColors.border },
  notesLabel: { fontSize: 12, fontWeight: "700", color: triplyColors.teal, marginBottom: 4 },
  notesText: { fontSize: 13, color: triplyColors.ink, lineHeight: 20 },
});
