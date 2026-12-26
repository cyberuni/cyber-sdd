// A parse kept for the run, so one text is parsed once however many readings and resolvers ask (reading.spec.md E4). It
// is kept by the path and the text itself, so a changed text is parsed anew; nothing is kept on disk.

/** `parse` with its result kept by path and text. The result is shared, so no caller changes it. */
export function parsedOnce<T>(parse: (path: string, text: string) => T): (path: string, text: string) => T {
	const kept = new Map<string, Map<string, T>>()
	return (path, text) => {
		let byText = kept.get(path)
		if (!byText) kept.set(path, (byText = new Map()))
		if (!byText.has(text)) byText.set(text, parse(path, text))
		return byText.get(text) as T
	}
}
