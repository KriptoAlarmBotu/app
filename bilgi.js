"use strict";
// Coin ekranının altındaki "hakkında" kartı: borsadaki coin'ler için CoinGecko, DEX coin'leri için GeckoTerminal. Anahtar gerekmez.
const BL = TR ? {
  hak: s => `${s} hakkında`, rank: "Sıralama", mc: "Piyasa değeri", fdv: "Tam seyreltilmiş değer", hac: "24 saat hacim", arz: "Dolaşımdaki arz", top: "Toplam arz", maks: "En yüksek arz",
  ath: "Tüm zamanların zirvesi", atl: "Tüm zamanların dibi", cikis: "Çıkış tarihi", kat: "Kategori", ag: "Ağ", lik: "Likidite", kont: "Kontrat adresi",
  devam: "Devamını oku", az: "Daha az", web: "Web sitesi", wp: "Teknik belge", kopya: "Kontrat adresi kopyalandı.", kaynak: k => `Kaynak: ${k}`,
  uyari: "Kontrat adresini coin'in resmi sayfasından doğrula. Aynı adla sahte coin'ler olabilir.", bilgi: "Bu bilgiler yatırım tavsiyesi değildir."
} : {
  hak: s => `About ${s}`, rank: "Rank", mc: "Market cap", fdv: "Fully diluted value", hac: "24h volume", arz: "Circulating supply", top: "Total supply", maks: "Max supply",
  ath: "All-time high", atl: "All-time low", cikis: "Launch date", kat: "Category", ag: "Network", lik: "Liquidity", kont: "Contract address",
  devam: "Read more", az: "Show less", web: "Website", wp: "Whitepaper", kopya: "Contract address copied.", kaynak: k => `Source: ${k}`,
  uyari: "Verify the contract address on the coin's official page. Fake coins can share the same name.", bilgi: "This is not investment advice."
};
const BNET = { ethereum: "Ethereum", bsc: "BNB Chain", solana: "Solana", base: "Base", arbitrum: "Arbitrum", polygon: "Polygon", avalanche: "Avalanche", optimism: "Optimism", tron: "TRON", ton: "TON", sui: "Sui" };

async function bj(u) {                       // zaman aşımlı JSON isteği
  const k = new AbortController(), z = setTimeout(() => k.abort(), 9000);
  try { const r = await fetch(u, { signal: k.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(z); }
}
const bOnce = (a, f) => { try { const o = JSON.parse(localStorage.getItem(a) || "null"); return o && Date.now() - o.t < 12 * 36e5 ? o.v : null; } catch (e) { return null; } };
const bYaz = (a, v) => { try { localStorage.setItem(a, JSON.stringify({ t: Date.now(), v })); } catch (e) {} };
const bMetin = h => { try { return (new DOMParser().parseFromString(String(h || ""), "text/html").body.textContent || "").replace(/\s+/g, " ").trim().slice(0, 1400); } catch (e) { return ""; } };   // HTML'i çalıştırmadan düz metne çevirir
const bHttps = u => typeof u === "string" && /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : null;


// Açıklama ve kategori kullanıcının dilinde değilse (CoinGecko çoğu dilde metin vermez) ücretsiz çeviri servisiyle çevirir; olmazsa İngilizce kalır
async function bCevir(t, dil) {
  const r = await bj("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" + encodeURIComponent(dil) + "&dt=t&q=" + encodeURIComponent(t));
  return (r[0] || []).map(x => x[0]).join("");
}
async function bCevirHepsi(o, yerli) {
  const dil = V.l || "en"; if (dil === "en" || dil.startsWith("en-")) return o;
  try {
    if (o.kat && o.kat.length) o.kat = (await bCevir(o.kat.join("\n"), dil)).split("\n").map(x => x.trim()).filter(Boolean).slice(0, 3);
    if (o.ac && !yerli) {
      const p = o.ac.match(/[^.!?]+[.!?]*\s*/g) || [o.ac], k = []; let a = "";
      for (const x of p) { if ((a + x).length > 800 && a) { k.push(a); a = ""; } a += x; } if (a) k.push(a);
      o.ac = (await Promise.all(k.map(x => bCevir(x, dil)))).join(" ").replace(/\s+/g, " ").trim();
    }
  } catch (e) {}
  return o;
}
async function cgBilgi(c) {
  const S = String(c.s).toLowerCase(), anah = "bcg2:" + S + ":" + V.l;
  let o = bOnce(anah); if (o) return o;
  let id = bOnce("bid:" + S);
  if (!id) {
    const l = ((await bj(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(c.s)}`)).coins || []).filter(x => String(x.symbol).toLowerCase() === S);
    const b = l.filter(x => x.market_cap_rank).sort((m, n) => m.market_cap_rank - n.market_cap_rank)[0] || l[0];
    if (!b) return null; id = b.id; bYaz("bid:" + S, id);
  }
  const d = await bj(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}?localization=${V.l !== "en"}&tickers=false&community_data=false&developer_data=false&sparkline=false`), m = d.market_data || {}, ln = d.links || {};
  const yaz = d.description || {}, yer = bMetin(yaz[V.l] || yaz[V.l.split("-")[0]]), ac = yer || bMetin(yaz.en);
  const bag = [[BL.web, (ln.homepage || []).find(bHttps)], [BL.wp, ln.whitepaper], ["X", ln.twitter_screen_name && "https://x.com/" + ln.twitter_screen_name], ["Telegram", ln.telegram_channel_identifier && "https://t.me/" + ln.telegram_channel_identifier], ["Reddit", ln.subreddit_url], ["Explorer", (ln.blockchain_site || []).find(x => bHttps(x))]].filter(x => bHttps(x[1]));
  o = { kaynak: "CoinGecko", ad: d.name, rank: d.market_cap_rank, mc: (m.market_cap || {}).usd, fdv: (m.fully_diluted_valuation || {}).usd, hac: (m.total_volume || {}).usd, arz: m.circulating_supply, top: m.total_supply, maks: m.max_supply,
    ath: (m.ath || {}).usd, athT: (m.ath_date || {}).usd, athY: (m.ath_change_percentage || {}).usd, atl: (m.atl || {}).usd, atlT: (m.atl_date || {}).usd, atlY: (m.atl_change_percentage || {}).usd,
    cikis: d.genesis_date, kat: (d.categories || []).filter(Boolean).slice(0, 3), ac, bag };
  await bCevirHepsi(o, !!yer); bYaz(anah, o); return o;
}
async function dxBilgi(c) {
  const net = AG[c.src] || c.src, anah = "bdx2:" + V.l + ":" + c.src + ":" + String(c.adr).toLowerCase();
  let o = bOnce(anah); if (o) return o;
  const [i, t] = await Promise.all([bj(`https://api.geckoterminal.com/api/v2/networks/${net}/tokens/${c.adr}/info`).catch(() => null), bj(`https://api.geckoterminal.com/api/v2/networks/${net}/tokens/${c.adr}`).catch(() => null)]);
  const a = (i && i.data && i.data.attributes) || {}, k = (t && t.data && t.data.attributes) || {};
  if (!i && !t) return null;
  const dc = +k.decimals, arz = k.total_supply && isFinite(dc) ? +k.total_supply / Math.pow(10, dc) : null;
  const bag = [[BL.web, (a.websites || []).find(bHttps)], ["X", a.twitter_handle && "https://x.com/" + a.twitter_handle], ["Telegram", a.telegram_handle && "https://t.me/" + a.telegram_handle], ["Discord", a.discord_url]].filter(x => bHttps(x[1]));
  o = { kaynak: "GeckoTerminal", dex: 1, ad: a.name || k.name, mc: +k.market_cap_usd || null, fdv: +k.fdv_usd || null, hac: +((k.volume_usd || {}).h24) || null, lik: +k.total_reserve_in_usd || null, top: arz, kat: (a.categories || []).slice(0, 3), ac: bMetin(a.description), bag };
  await bCevirHepsi(o, false); bYaz(anah, o); return o;
}
function bCiz(c, o) {
  const e = $("#bilgi"); if (!e || acik !== c) return;
  const oran = para === "TRY" && kur ? kur : 1, pr = n => n == null || !isFinite(n) ? null : birim(say(n * oran, { notation: "compact", maximumFractionDigits: 2 }), para), sy = n => n == null || !isFinite(n) ? null : say(n, { notation: "compact", maximumFractionDigits: 2 }) + " " + c.s,
    tar = t => { const d = new Date(t); return isNaN(d) ? "" : d.toLocaleDateString(YER, { year: "numeric", month: "short", day: "numeric" }); },
    zirve = (v, t, y) => v == null ? null : fy(cev(v)) + (t ? ` (${tar(t)}${y != null ? ", " + (y > 0 ? "+" : "−") + say(Math.abs(y), { maximumFractionDigits: 1 }) + "%" : ""})` : ""),
    kis = c.adr ? String(c.adr).slice(0, 6) + "…" + String(c.adr).slice(-4) : null;
  const st = [[BL.rank, o.rank ? "#" + o.rank : null], [BL.mc, pr(o.mc)], [BL.fdv, pr(o.fdv)], [BL.hac, pr(o.hac)], [BL.lik, pr(o.lik)], [BL.arz, sy(o.arz)], [BL.top, sy(o.top)], [BL.maks, sy(o.maks)], [BL.ath, zirve(o.ath, o.athT, o.athY)], [BL.atl, zirve(o.atl, o.atlT, o.atlY)],
    [BL.cikis, o.cikis ? tar(o.cikis) : null], [BL.ag, c.adr ? BNET[c.src] || c.src : null], [BL.kat, (o.kat || []).join(", ") || null]].filter(x => x[1]);
  if (!st.length && !o.ac && !(o.bag || []).length) { e.innerHTML = ""; return; }
  e.innerHTML = `<section class="kart bilgi"><h3>${E(BL.hak(o.dex ? c.s : o.ad || c.s))}</h3>` +
    (st.length ? `<dl class="bgrid">${st.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("")}</dl>` : "") +
    (kis ? `<button class="bchip bkont" data-bkop>${E(BL.kont)}: ${E(kis)}</button>` : "") +
    (o.ac ? `<p class="bac kisa" id="bac">${E(o.ac)}</p><button class="blink" data-bdev hidden>${E(BL.devam)}</button>` : "") +
    ((o.bag || []).length ? `<div class="bbag">${o.bag.map(([a, u]) => `<button class="bchip" data-bgit="${E(u)}">${E(a)}</button>`).join("")}</div>` : "") +
    (o.dex ? `<p class="bnot">${E(BL.uyari)}</p>` : "") + `<p class="bnot">${E(BL.kaynak(o.kaynak))}. ${E(BL.bilgi)}</p></section>`;
  const ac = $("#bac"), dv = e.querySelector("[data-bdev]"); if (ac && dv) dv.hidden = ac.scrollHeight <= ac.clientHeight + 2;
  e.onclick = ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.bgit) { const u = bHttps(b.dataset.bgit); if (u) { if (tg) tg.openLink(u); else window.open(u, "_blank", "noopener"); } }
    else if ("bdev" in b.dataset) { const k = ac.classList.toggle("kisa"); b.textContent = k ? BL.devam : BL.az; }
    else if ("bkop" in b.dataset) { try { navigator.clipboard.writeText(c.adr); bildir(BL.kopya); } catch (x) {} }
  };
}
async function bilgiYukle(c) {
  try { const o = c.adr ? await dxBilgi(c) : c.src === "b" || c.id ? await cgBilgi(c) : null; if (o) bCiz(c, o); } catch (e) {}
}
document.addEventListener("gesturestart", e => e.preventDefault());      // iOS: sayfa yakınlaşmasın, grafik kendi hareketini kullanır
