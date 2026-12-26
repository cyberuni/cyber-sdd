export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return ['date,title', ...sorted.map((r) => `${r.date},${r.title}`)].join('\n')
}
