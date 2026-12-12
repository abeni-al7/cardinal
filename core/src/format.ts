export const thousands = (n: number) => Math.round(n).toLocaleString('en-GB')

export function plural(n: number, one: string, many?: string): string {
  if (many) return `${thousands(n)} ${n === 1 ? one : many}`
  return `${thousands(n)} ${n === 1 ? one : `${one}s`}`
}

/** 1.2k, 34k, 1.5M: compact counts for headings. */
export function compact(n: number): string {
  if (n < 10_000) return thousands(n)
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 100_000 ? 1 : 0).replace(/\.0$/, '')}k`
  return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 2 : 1).replace(/\.?0+$/, '')}M`
}

export function money(n: number, currency = '$'): string {
  return `${currency}${n < 100 ? n.toFixed(2) : thousands(n)}`
}
