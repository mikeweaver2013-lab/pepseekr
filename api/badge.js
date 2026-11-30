// /badge/:id.svg — the badge a listed store can put on its own site. Links back to that store's
// PepSeekr page. Shows only facts we can stand behind: the store's name and how many of its
// listings we track. Deliberately no score and no rank: a badge a store chooses to display must
// never look like something it earned by displaying it.
import { loadCatalog, esc } from "./_lib.js";
export const config = { runtime: "edge" };

const W = 200, H = 54;

export default async function handler(req) {
  const u = new URL(req.url);
  const id = (u.searchParams.get("v") || "").toLowerCase().replace(/\.svg$/, "");
  let name = "", n = 0;
  try {
    const { V, ROWS } = await loadCatalog();
    if (V[id]) { name = V[id].name; n = ROWS.filter(r => r.v === id).length; }
  } catch { /* fall through to the generic badge */ }

  const line2 = n ? `${n} listing${n === 1 ? "" : "s"} compared` : "Compare our prices";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name ? name + " on PepSeekr" : "PepSeekr")}">
  <title>${esc(name ? `${name} on PepSeekr` : "Compare our prices on PepSeekr")}</title>
  <rect width="${W}" height="${H}" rx="8" fill="#0b2545"/>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="7" fill="none" stroke="#1d4e89" stroke-width="1"/>
  <g transform="translate(12,15)">
    <circle cx="11" cy="11" r="9" fill="none" stroke="#6ec6ff" stroke-width="2.5"/>
    <line x1="17.5" y1="17.5" x2="23" y2="23" stroke="#6ec6ff" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <text x="48" y="24" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="13" font-weight="600" fill="#ffffff">PepSeekr</text>
  <text x="48" y="40" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10.5" fill="#9fc3e8">${esc(line2)}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "CDN-Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
