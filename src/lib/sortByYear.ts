export function getYearSortValue(yearStr: string): number {
  const lower = yearStr.toLowerCase()
  if (
    lower.includes('present') ||
    lower.includes('now') ||
    lower.includes('sekarang')
  ) {
    return 9999
  }
  const matches = yearStr.match(/\d{4}/g)
  if (!matches || matches.length === 0) return 0
  return Math.max(...matches.map((y) => Number.parseInt(y, 10)))
}

export function sortNewestFirst<T extends { year: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => getYearSortValue(b.year) - getYearSortValue(a.year)
  )
}
