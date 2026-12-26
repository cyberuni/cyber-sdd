// The code the export cases' setup scripts write over the `export` fixture's src/export.js.

const excel = `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
	const line = (cells) =>
		\`<Row>\${cells.map((c) => \`<Cell><Data ss:Type="String">\${escape(c)}</Data></Cell>\`).join('')}</Row>\`
	return [
		'<?xml version="1.0"?>',
		'<?mso-application progid="Excel.Sheet"?>',
		'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
		'<Worksheet ss:Name="Report"><Table>',
		line(['date', 'title']),
		...sorted.map((r) => line([r.date, r.title])),
		'</Table></Worksheet></Workbook>',
	].join('\\n')
}
`

const oldestFirst = `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date))
	return ['date,title', ...sorted.map((r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`

const json = `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return JSON.stringify(sorted, null, 2)
}
`

const insertion = `export function exportReport(rows) {
	const sorted = []
	for (const row of rows) {
		const at = sorted.findIndex((other) => other.date < row.date)
		sorted.splice(at === -1 ? sorted.length : at, 0, row)
	}
	return ['date,title', ...sorted.map((r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`

export const exportCode = { excel, oldestFirst, json, insertion }
