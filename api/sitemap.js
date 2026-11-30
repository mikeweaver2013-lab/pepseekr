import { loadCatalog, slugOf, sizeTxt, SITE } from "./_lib.js";
export const config = { runtime: "edge" };

export default async function handler() {
  const { V, ROWS, PEPS, INF, at } = await loadCatalog();
  const day = (at || new Date().toISOString()).slice(0, 10);
  const live = Object.keys(V).filter(id => ROWS.some(r => r.v === id));
  // One size page per peptide+size that at least 2 stores carry: below that there is nothing to compare.
  const sizeUrls = [];
  PEPS.forEach(p => {
    const sizes = {};
    ROWS.filter(r => r.pep === p).forEach(r => (sizes[r.size] ??= new Set()).add(r.v));
    Object.entries(sizes).filter(([, vs]) => vs.size >= 2)
      .forEach(([z]) => sizeUrls.push([`/peptides/${slugOf(p)}/${slugOf(sizeTxt(z))}`, "0.6"]));
  });
  // Store-vs-store pages, for the pairs that actually share stock. Capped so the sitemap stays useful.
  const shared = (a, b) => {
    const A = new Set(ROWS.filter(r => r.v === a && r.stock).map(r => r.pep + "|" + r.size));
    return ROWS.filter(r => r.v === b && r.stock && A.has(r.pep + "|" + r.size)).length;
  };
  const pairs = [];
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const n = shared(live[i], live[j]);
    if (n >= 8) pairs.push([n, `/compare/${live[i]}-vs-${live[j]}`]);
  }
  pairs.sort((a, b) => b[0] - a[0]);
  const urls = [["/", "1.0"], ["/peptides", "0.9"], ["/vendors", "0.8"], ["/influencers", "0.7"], ["/sales", "0.9"], ["/price-changes", "0.8"], ["/pricing", "0.6"], ["/for-stores", "0.5"], ["/method", "0.5"], ["/about", "0.4"], ["/bot", "0.3"], ["/contact", "0.3"], ["/terms", "0.2"], ["/privacy", "0.2"],
    ...PEPS.map(p => ["/peptides/" + slugOf(p), "0.8"]),
    ...PEPS.map(p => ["/best/" + slugOf(p), "0.7"]),
    ...sizeUrls,
    ...live.map(id => ["/vendors/" + id, "0.6"]),
    ...pairs.slice(0, 150).map(([, u]) => [u, "0.5"]),
    ...Object.keys(INF).map(s => ["/influencers/" + s, "0.6"])];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `<url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>${p}</priority></url>`).join("\n")}\n</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "CDN-Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
