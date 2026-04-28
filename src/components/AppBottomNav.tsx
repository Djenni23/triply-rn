import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { triplyColors } from "../lib/triplyTheme";

type NavKey = "home" | "trips" | "add" | "budget" | "profile";

interface BottomNavItem {
  key: NavKey;
  label: string;
  onPress?: () => void;
}

interface AppBottomNavProps {
  active: NavKey;
  items: BottomNavItem[];
}

export default function AppBottomNav({ active, items }: AppBottomNavProps) {
  return (
    <View style={styles.wrap}>
      {items.map((item) => {
        const isActive = item.key === active;
        const isAdd = item.key === "add";
        return (
          <TouchableOpacity
            key={item.key}
            style={[styles.item, isAdd && styles.addItem]}
            onPress={item.onPress}
            activeOpacity={0.82}
          >
            <View style={[styles.iconBox, isActive && styles.iconBoxActive, isAdd && styles.addIconBox]}>
              <NavIcon name={item.key} active={isActive || isAdd} />
            </View>
            {!isAdd && <Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text>}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function NavIcon({ name, active }: { name: NavKey; active: boolean }) {
  const color = active ? triplyColors.white : "#6f827c";
  const darkColor = active ? triplyColors.white : "#47635d";

  if (name === "home") {
    return (
      <View style={styles.icon}>
        <View style={[styles.homeRoof, { borderColor: darkColor }]} />
        <View style={[styles.homeBase, { borderColor: darkColor }]} />
      </View>
    );
  }

  if (name === "trips") {
    return (
      <View style={styles.icon}>
        <View style={[styles.bagBody, { borderColor: darkColor }]} />
        <View style={[styles.bagHandle, { borderColor: darkColor }]} />
      </View>
    );
  }

  if (name === "add") {
    return (
      <View style={styles.icon}>
        <View style={[styles.plusLine, { backgroundColor: color }]} />
        <View style={[styles.plusLineVertical, { backgroundColor: color }]} />
      </View>
    );
  }

  if (name === "budget") {
    return (
      <View style={styles.icon}>
        <View style={[styles.walletBody, { borderColor: darkColor }]} />
        <View style={[styles.walletDot, { backgroundColor: darkColor }]} />
      </View>
    );
  }

  return (
    <View style={styles.icon}>
      <View style={[styles.userHead, { borderColor: darkColor }]} />
      <View style={[styles.userBody, { borderColor: darkColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 16,
    height: 72,
    borderRadius: 28,
    backgroundColor: "rgba(16,35,31,0.9)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#053f3c",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4 },
  addItem: { marginTop: -26 },
  iconBox: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  iconBoxActive: { backgroundColor: triplyColors.teal },
  addIconBox: { width: 54, height: 54, borderRadius: 27, backgroundColor: "#f9734d" },
  label: { color: "rgba(255,255,255,0.62)", fontSize: 10, fontWeight: "800" },
  labelActive: { color: triplyColors.white },
  icon: { width: 22, height: 22, alignItems: "center", justifyContent: "center" },
  homeRoof: {
    width: 14,
    height: 14,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    transform: [{ rotate: "45deg" }],
    marginTop: 2,
  },
  homeBase: { width: 14, height: 10, borderWidth: 2, borderTopWidth: 0, borderRadius: 2, marginTop: -5 },
  bagBody: { width: 16, height: 14, borderWidth: 2, borderRadius: 4, marginTop: 5 },
  bagHandle: { position: "absolute", top: 2, width: 9, height: 7, borderTopWidth: 2, borderLeftWidth: 2, borderRightWidth: 2, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  plusLine: { width: 18, height: 3, borderRadius: 999 },
  plusLineVertical: { position: "absolute", width: 3, height: 18, borderRadius: 999 },
  walletBody: { width: 18, height: 14, borderWidth: 2, borderRadius: 5 },
  walletDot: { position: "absolute", right: 5, width: 4, height: 4, borderRadius: 2 },
  userHead: { width: 9, height: 9, borderWidth: 2, borderRadius: 5, marginBottom: 2 },
  userBody: { width: 17, height: 9, borderWidth: 2, borderTopLeftRadius: 9, borderTopRightRadius: 9, borderBottomWidth: 0 },
});
