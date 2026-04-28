import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { triplyColors } from "../lib/triplyTheme";

interface Props { icon?: string; title: string; description: string; action?: React.ReactNode; }

export default function EmptyState({ icon, title, description, action }: Props) {
  return (
    <View style={styles.container}>
      {icon ? (
        <Text style={styles.icon}>{icon}</Text>
      ) : (
        <View style={styles.mark}>
          <View style={styles.markRing} />
          <View style={styles.markLine} />
        </View>
      )}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.desc}>{description}</Text>
      {action && <View style={styles.actionWrap}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 54,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1,
    borderColor: triplyColors.border,
  },
  icon: { fontSize: 40, marginBottom: 16 },
  mark: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: "#edf8f6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  markRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderColor: triplyColors.teal,
  },
  markLine: {
    width: 18,
    height: 3,
    borderRadius: 999,
    backgroundColor: triplyColors.teal,
    transform: [{ rotate: "-38deg" }],
    marginTop: -5,
    marginLeft: 12,
  },
  title: { fontSize: 18, lineHeight: 24, fontWeight: "900", color: triplyColors.ink, marginBottom: 7 },
  desc: { fontSize: 14, color: triplyColors.muted, textAlign: "center", maxWidth: 280, lineHeight: 21 },
  actionWrap: { marginTop: 22 },
});
