import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type AuthTab = "signin" | "signup";

const AUTH_TABS: AuthTab[] = ["signin", "signup"];

interface AuthModeTabsProps {
  value: AuthTab;
  onChange: (tab: AuthTab) => void;
}

export default function AuthModeTabs({ value, onChange }: AuthModeTabsProps) {
  return (
    <View style={styles.tabs}>
      {AUTH_TABS.map((item) => {
        const active = value === item;
        return (
          <TouchableOpacity
            key={item}
            style={[styles.tab, active && styles.tabActive]}
            onPress={() => onChange(item)}
            activeOpacity={0.84}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>
              {item === "signin" ? "Sign in" : "Create"}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: "#edf8f6",
    borderRadius: 18,
    padding: 4,
    marginBottom: 20,
  },
  tab: { flex: 1, minHeight: 46, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  tabActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#053f3c",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  tabText: { color: "#6b7b75", fontSize: 14, fontWeight: "900" },
  tabTextActive: { color: "#148a84" },
});
