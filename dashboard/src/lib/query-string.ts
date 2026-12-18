type QueryValue = string | number | boolean | undefined;

/** `?a=1&b=x` from defined, non-empty values only; empty string when there are none. */
export function toQueryString(params: Record<string, QueryValue>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  const text = qs.toString();
  return text ? `?${text}` : "";
}
