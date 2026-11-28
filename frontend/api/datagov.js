// Relay for the AGMARKNET mandi feed on data.gov.in.
// data.gov.in refuses connections from many servers outside India (including Render),
// so the backend calls this function instead. vercel.json pins it to Mumbai (bom1).
// Only the mandi price resource is allowed, so this can't be used as an open proxy.

const ALLOWED = new Set(
  (process.env.DATA_GOV_IN_RESOURCES || "9ef84268-d588-465a-a308-a864a43d0070").split(",").map((s) => s.trim())
);

export default async function handler(req, res) {
  // vercel.json rewrites /api/datagov/<resource>?... to /api/datagov?resource=<resource>&...
  const url = new URL(req.url, "http://localhost");
  const resource = url.searchParams.get("resource") || url.pathname.split("/").filter(Boolean).pop();
  if (!ALLOWED.has(resource)) {
    res.status(404).json({ error: "Unknown resource" });
    return;
  }
  url.searchParams.delete("resource");

  const target = `https://api.data.gov.in/resource/${resource}?${url.searchParams.toString().replace(/\+/g, "%20")}`;
  try {
    const upstream = await fetch(target, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(9000),
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch (e) {
    res.status(502).json({ error: "data.gov.in unreachable", detail: String(e) });
  }
}
