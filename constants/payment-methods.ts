export type PaymentMethod = "cash" | "transfer" | "pos";

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Transfer" },
  { value: "pos", label: "POS" },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethod = "cash";

export function paymentMethodLabel(m: string | null | undefined): string {
  return PAYMENT_METHODS.find((p) => p.value === m)?.label ?? "Not recorded";
}