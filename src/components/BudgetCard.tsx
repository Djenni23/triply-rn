import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Expense } from "../types";
import { calcBudgetPercent, calcBudgetRemaining, calcTotalSpent, formatCurrency } from "../lib/budget";
import { triplyColors } from "../lib/triplyTheme";
import ProgressBar from "./ProgressBar";

interface Props { budget: number; currency: string; expenses: Expense[]; }

export default function BudgetCard({ budget, currency, expenses }: Props) {
  const spent = calcTotalSpent(expenses);
  const remaining = calcBudgetRemaining(budget, expenses);
  const percent = calcBudgetPercent(budget, expenses);
  const isOver = remaining < 0;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Total Budget</Text>
      <Text style={styles.total}>{formatCurrency(budget, currency)}</Text>
      <ProgressBar percent={percent} light />
      <View style={styles.row}>
        <View style={styles.box}>
          <Text style={styles.boxLabel}>Spent</Text>
          <Text style={styles.boxValue}>{formatCurrency(spent, currency)}</Text>
          <Text style={styles.boxSub}>{percent.toFixed(0)}% used</Text>
        </View>
        <View style={[styles.box, isOver && styles.overBox]}>
          <Text style={styles.boxLabel}>{isOver ? "Over budget" : "Remaining"}</Text>
          <Text style={[styles.boxValue, isOver && styles.overText]}>{formatCurrency(Math.abs(remaining), currency)}</Text>
          <Text style={styles.boxSub}>{isOver ? "exceeded!" : `${(100 - percent).toFixed(0)}% left`}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: triplyColors.teal, borderRadius: 20, padding: 20 },
  label: { fontSize: 11, color: "rgba(255,255,255,0.68)", fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  total: { fontSize: 28, fontWeight: "800", color: triplyColors.white, marginBottom: 16 },
  row: { flexDirection: "row", gap: 12, marginTop: 16 },
  box: { flex: 1, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 14, padding: 12 },
  overBox: { backgroundColor: "rgba(239,68,68,0.3)" },
  boxLabel: { fontSize: 11, color: "rgba(255,255,255,0.68)", marginBottom: 4 },
  boxValue: { fontSize: 15, fontWeight: "700", color: triplyColors.white },
  overText: { color: "#fca5a5" },
  boxSub: { fontSize: 11, color: "rgba(255,255,255,0.68)", marginTop: 2 },
});
