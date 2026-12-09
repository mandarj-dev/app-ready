export function assertSameOriginMutation(headers: Headers): void {
  const site = headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return;
  if (site != null) {
    throw new Error("Cross-site request blocked");
  }
  const origin = headers.get("origin");
  if (!origin || origin === "null") {
    throw new Error("Cross-site request blocked");
  }
}
