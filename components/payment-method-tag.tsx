import { StyleSheet, Text, View } from "react-native";
import { paymentMethodLabel } from "../constants/payment-methods";
import { useTheme } from "../context/theme-context";

export default function PaymentMethodTag({
  method,
}: {
  method: string | null | undefined;
}) {
  const { colors } = useTheme();
  if (!method) return null;
  return (
    <View
      style={[
        styles.tag,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {paymentMethodLabel(method)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  text: { fontSize: 11, fontWeight: "600" },
});