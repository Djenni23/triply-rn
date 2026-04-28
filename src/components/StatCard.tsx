import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { triplyColors } from "../lib/triplyTheme";

interface Props { label: string; value: string | number; sub?: string; accent?: "default" | "green" | "red" | "amber"; }

const colors = { default: triplyColors.teal, green: "#168f5f", red: "#e15b4f", amber: "#d87a32" };

export default function StatCard({ label, value, sub, accent = "default" }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: colors[accent] }]}>{value}</Text>
      {sub && <Text style={styles.sub}>{sub}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: triplyColors.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: triplyColors.border, shadowColor: "#053f3c", shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  label: { fontSize: 10, fontWeight: "600", color: triplyColors.muted, textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: 18, fontWeight: "700", marginTop: 4 },
  sub: { fontSize: 11, color: triplyColors.muted, marginTop: 2 },
});
