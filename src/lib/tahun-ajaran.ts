export function getTahunAjaranStartYear(date = new Date()): number {
  const jakarta = new Date(date.getTime() + 7 * 60 * 60 * 1000)
  const month = jakarta.getUTCMonth()
  return month >= 6 ? jakarta.getUTCFullYear() : jakarta.getUTCFullYear() - 1
}

export function getTahunAjaranRange(startYear: number): {
  startIso: string
  endIso: string
  label: string
} {
  const start = new Date(Date.UTC(startYear, 6, 1) - 7 * 60 * 60 * 1000)
  const end = new Date(Date.UTC(startYear + 1, 6, 1) - 7 * 60 * 60 * 1000)
  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    label: `${startYear}/${startYear + 1}`,
  }
}

export function getTahunAjaranStartYears(
  dates: string[],
  currentStartYear = getTahunAjaranStartYear(),
): number[] {
  const years = new Set<number>([currentStartYear])
  for (const value of dates) {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) {
      years.add(getTahunAjaranStartYear(date))
    }
  }
  return Array.from(years).sort((a, b) => b - a)
}
