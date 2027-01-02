import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { ErrorMessage } from "./ErrorMessage";

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
};

// The whole row is pressable, so the label is part of the touch target
export function Checkbox({ label, checked, onChange, error }: CheckboxProps) {
  const theme = useTheme();
  const borderColor = error ? theme.danger : checked ? theme.primary : theme.border;

  return (
    <View style={styles.container}>
      <Pressable
        role="checkbox"
        aria-checked={checked}
        accessibilityLabel={label}
        accessibilityHint={error}
        onPress={() => onChange(!checked)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View
          style={[
            styles.box,
            {
              borderColor,
              backgroundColor: checked ? theme.primary : theme.inputBackground,
            },
          ]}
        >
          {checked && (
            <SymbolView
              name={{ ios: "checkmark", android: "check", web: "check" }}
              size={18}
              tintColor={theme.onPrimary}
            />
          )}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      </Pressable>

      {Boolean(error) && <ErrorMessage>{error}</ErrorMessage>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.three,
    minHeight: 44,
  },
  pressed: {
    opacity: 0.8,
  },
  box: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    // Lets a long label wrap instead of running off the screen
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
});
