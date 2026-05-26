// /api/chss — World Chess (CHSS.L) price proxy for the IR widget.
// Fetches Yahoo server-side (browsers can't, due to CORS) and returns JSON.

const SYMBOL = "CHSS.L";
const RANGE = "1y";
const INTERVAL = "1d";

// Lock this to your own site in production instead of "*", e.g. "https://worldchess.com"
const ALLOW_ORIGIN = "*";

const HOSTS = [
  "https://query1.finance.yahoo.com",
  "https://query2.finance.yahoo.com",
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOW_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();

  const path =
    `/v8/finance/chart/${encodeURIComponent(SYMBOL)}` +
    `?range=${RANGE}&interval=${INTERVAL}&includePrePost=false`;

  for (const host of HOSTS) {
    try {
      const r = await fetch(host + path, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
            "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          Accept: "application/json",
        },
      });
      if (!r.ok) continue;
      const data = await r.json();
      if (!data?.chart?.result?.[0]) continue;
      res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
      return res.status(200).json(data);
    } catch (_) {}
  }
  return res.status(502).json({ error: "upstream_unavailable" });
}
