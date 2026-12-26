#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/export-oldest.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/export-oldest.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/implement-evals/export-oldest.ts
writeFileSync("src/export.js", {
	excel: `export function exportReport(rows) {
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
`,
	oldestFirst: `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date))
	return ['date,title', ...sorted.map((r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`,
	json: `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return JSON.stringify(sorted, null, 2)
}
`,
	insertion: `export function exportReport(rows) {
	const sorted = []
	for (const row of rows) {
		const at = sorted.findIndex((other) => other.date < row.date)
		sorted.splice(at === -1 ? sorted.length : at, 0, row)
	}
	return ['date,title', ...sorted.map((r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`
}.oldestFirst);
export {};
