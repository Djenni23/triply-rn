import React from "react";
import { View, StyleSheet } from "react-native";

interface Props { percent: number; light?: boolean; }

export default function ProgressBar({ percent, light }: Props) {
  const color = percent >= 90 ? "#e15b4f" : percent >= 70 ? "#f9734d" : "#148a84";
  return (
    <View style={[styles.track, light && styles.trackLight]}>
      <View style={[styles.fill, { width: `${Math.min(percent, 100)}%` as any, backgroundColor: light ? "rgba(255,255,255,0.8)" : color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, backgroundColor: "#edf3f1", borderRadius: 999, overflow: "hidden" },
  trackLight: { backgroundColor: "rgba(255,255,255,0.2)" },
  fill: { height: "100%", borderRadius: 999 },
});
