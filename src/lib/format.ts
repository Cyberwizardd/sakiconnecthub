/** Format a number as Nigerian Naira. */
export function formatNaira(value: number, opts?: { compact?: boolean }) {
  if (opts?.compact && value >= 1_000_000) {
    return `₦${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (opts?.compact && value >= 1_000) {
    return `₦${(value / 1_000).toFixed(0)}k`;
  }
  return `₦${value.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function pricePeriodLabel(period: "yearly" | "monthly" | "one_time") {
  if (period === "yearly") return "/year";
  if (period === "monthly") return "/month";
  return "";
}
