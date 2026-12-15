export function toCents(value: string): bigint {
  if (!/^-?\d+(\.\d{1,2})?$/.test(value)) throw new Error("Invalid monetary amount");
  const [whole, fraction = ""] = value.replace(/^-/, "").split(".");
  const result = BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
  return value.startsWith("-") ? -result : result;
}
export function sumMoney(values: string[]) { return values.reduce((s,v) => s + toCents(v), BigInt(0)); }
export function decimal(value: bigint) {
  const absolute = value < BigInt(0) ? -value : value;
  return `${value < BigInt(0) ? "-" : ""}${absolute / BigInt(100)}.${(absolute % BigInt(100)).toString().padStart(2,"0")}`;
}
export function formatMoney(value: bigint) {
  const [whole, fraction] = decimal(value).split(".");
  return `KES ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${fraction}`;
}
export function percentage(n: bigint, d: bigint) {
  return d > BigInt(0) ? `${decimal((n * BigInt(10000) + d / BigInt(2)) / d)}%` : "N/A";
}
