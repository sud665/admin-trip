export type CurrencyCode = "KRW" | "THB" | "VND" | "LAK";

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  KRW: "₩",
  THB: "฿",
  VND: "₫",
  LAK: "₭",
};

export const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  KRW: "한국 원",
  THB: "태국 바트",
  VND: "베트남 동",
  LAK: "라오스 킵",
};

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(currency === "KRW" ? "ko-KR" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" ? 0 : 2,
  }).format(amount);
}
