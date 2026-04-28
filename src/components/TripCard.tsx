import React from "react";
import { ImageBackground, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Trip, Expense } from "../types";
import { calcBudgetPercent, calcTotalSpent, formatCurrency, formatDate, getDaysUntil } from "../lib/budget";
import { triplyColors } from "../lib/triplyTheme";
import ProgressBar from "./ProgressBar";

const ACCENTS = ["#148a84", "#2f9f9a", "#f9734d", "#173c36", "#68b8ad"];
const TRIP_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
];

interface Props { trip: Trip; expenses: Expense[]; index?: number; }

export default function TripCard({ trip, expenses, index = 0 }: Props) {
  const router = useRouter();
  const spent = calcTotalSpent(expenses);
  const percent = calcBudgetPercent(trip.budget, expenses);
  const daysUntil = getDaysUntil(trip.startDate);
  const accent = ACCENTS[index % ACCENTS.length];
  const image = TRIP_IMAGES[index % TRIP_IMAGES.length];
  const status = daysUntil > 0 ? `In ${daysUntil} days` : daysUntil === 0 ? "Starts today" : "In progress";

  return (
    <TouchableOpacity activeOpacity={0.86} onPress={() => router.push(`/(app)/trips/${trip.id}`)}>
      <View style={styles.card}>
        <ImageBackground source={{ uri: image }} style={styles.image} imageStyle={styles.imageInner}>
          <View style={styles.imageOverlay} />
          <View style={styles.header}>
            <View style={styles.titleWrap}>
              <Text style={styles.status}>{status}</Text>
              <Text style={styles.title} numberOfLines={1}>{trip.title}</Text>
              <View style={styles.destinationRow}>
                <View style={[styles.destinationDot, { backgroundColor: accent }]} />
                <Text style={styles.destination} numberOfLines={1}>{trip.destination}</Text>
              </View>
            </View>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyText}>{trip.currency}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <View>
              <Text style={styles.metaLabel}>Dates</Text>
              <Text style={styles.metaValue}>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</Text>
            </View>
          </View>

          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Budget used</Text>
            <Text style={styles.budgetValue}>
              {formatCurrency(spent, trip.currency)} / {formatCurrency(trip.budget, trip.currency)}
            </Text>
          </View>
          <ProgressBar percent={percent} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderRadius: 26,
    backgroundColor: triplyColors.white,
    borderWidth: 1,
    borderColor: triplyColors.border,
    shadowColor: "#053f3c",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  image: { height: 150, padding: 16, justifyContent: "flex-end", backgroundColor: triplyColors.ink },
  imageInner: { borderTopLeftRadius: 25, borderTopRightRadius: 25 },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.26)" },
  header: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 14 },
  titleWrap: { flex: 1 },
  status: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.22)",
    color: triplyColors.white,
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 8,
  },
  title: { fontSize: 22, lineHeight: 27, fontWeight: "900", color: triplyColors.white, letterSpacing: 0 },
  destinationRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  destinationDot: { width: 8, height: 8, borderRadius: 4 },
  destination: { flex: 1, fontSize: 13, color: "rgba(255,255,255,0.82)", fontWeight: "800" },
  currencyBadge: {
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  currencyText: { fontSize: 12, fontWeight: "900", color: triplyColors.teal },
  body: { padding: 16 },
  metaRow: {},
  metaLabel: { color: "#7c8b86", fontSize: 11, fontWeight: "900", marginBottom: 4, textTransform: "uppercase" },
  metaValue: { color: triplyColors.ink, fontSize: 13, fontWeight: "800" },
  budgetRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16, marginBottom: 9, gap: 12 },
  budgetLabel: { fontSize: 13, color: triplyColors.muted, fontWeight: "800" },
  budgetValue: { flexShrink: 1, textAlign: "right", fontSize: 12, fontWeight: "900", color: triplyColors.ink },
});
