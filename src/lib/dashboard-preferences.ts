export function readPreference(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

export function savePreference(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* Retain the in-memory selection. */ }
}

export function widgetLayout(saved: string | null) {
  const empty = { order: [] as string[], hidden: [] as string[], closed: [] as string[] };
  if (!saved) return empty;
  try {
    const data = JSON.parse(saved);
    for (const key of Object.keys(empty) as (keyof typeof empty)[]) {
      const items = data?.[key];
      if (!Array.isArray(items) || !items.every(item => typeof item === "string")) return empty;
    }
    return { order: data.order, hidden: data.hidden, closed: data.closed } as typeof empty;
  } catch { return empty }
}
