import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { PAYMENT_METHODS, type PaymentMethod } from "../constants/payment-methods";
import { useTheme } from "../context/theme-context";

type Props = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled?: boolean;
};

export default function PaymentMethodPicker({ value, onChange, disabled }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>Paid by</Text>
      <View style={styles.row}>
        {PAYMENT_METHODS.map((m) => {
          const active = m.value === value;
          return (
            <TouchableOpacity
              key={m.value}
              disabled={disabled}
              activeOpacity={0.85}
              onPress={() => onChange(m.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.inputBackground,
                  borderColor: active ? colors.primary : colors.inputBorder,
                  opacity: disabled ? 0.6 : 1,
                },
              ]}
            >
              <Text
                style={[styles.chipText, { color: active ? colors.primaryText : colors.text }]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 8 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  row: { flexDirection: "row", gap: 8 },
  chip: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  chipText: { fontSize: 14, fontWeight: "700" },
});