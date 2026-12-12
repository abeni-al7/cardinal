import type { Counts, FamilyStat, Finding } from '@cardinal/core'

/** Drawers per lettered row of codes: A1 to A6, then B1. Codes follow rank, not the screen's columns. */
export const PER_ROW = 6
export const MAX_DRAWERS = 36
/** Drawers with fewer cards than this are listed on one line rather than drawn, once a dozen are drawn. */
export const SMALL = 10
export const ALWAYS = 12

export function drawerCode(rank: number): string {
  return `${String.fromCharCode(65 + Math.floor(rank / PER_ROW))}${(rank % PER_ROW) + 1}`
}

/** How full a drawer looks: log scale, so one giant drawer does not flatten the rest. */
export function depth(series: number, most: number): number {
  if (series <= 0 || most <= 0) return 0
  return Math.max(0.04, Math.log10(series + 1) / Math.log10(most + 1))
}

export function afterCounts(after: Counts | undefined): Map<string, number> {
  return new Map((after?.families ?? []).map((f) => [f.name, f.series]))
}

/** Families whose drawers carry the red rule: a label in them holds values that grow with traffic. */
export function runaway(f: FamilyStat): boolean {
  return f.labels.some((l) => l.unbounded && l.removes > 0)
}

export function findingFor(findings: Finding[], family: string): number {
  return findings.findIndex((f) => f.family === family) + 1
}
