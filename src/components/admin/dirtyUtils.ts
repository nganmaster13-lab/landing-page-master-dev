/**
 * Produces a deterministic JSON representation where object keys are sorted
 * and `undefined` properties (or empty-string optional fields? no, exact `undefined`
 * values) are omitted — matching Firestore serialization semantics.
 */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value
      .map((item) => (item === undefined ? 'null' : canonicalStringify(item)))
      .join(',')}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return `{${entries
    .map(([k, v]) => `${JSON.stringify(k)}:${canonicalStringify(v)}`)
    .join(',')}}`;
}

export function isDeepEqualJson(a: unknown, b: unknown): boolean {
  return canonicalStringify(a) === canonicalStringify(b);
}
