import React from "react";
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";

interface AuthTextFieldProps extends TextInputProps {
  label: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthTextField({ label, containerStyle, style, ...props }: AuthTextFieldProps) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#9daaa6"
        selectionColor="#148a84"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: "#263d38", fontSize: 13, fontWeight: "900" },
  input: {
    minHeight: 56,
    borderRadius: 17,
    backgroundColor: "#f5fbfa",
    borderWidth: 1,
    borderColor: "#d9ebe8",
    paddingHorizontal: 16,
    color: "#10231f",
    fontSize: 16,
    fontWeight: "600",
  },
});
