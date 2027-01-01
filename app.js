"use strict";
// Klavye düğmesinden açılınca Telegram initData'yı boş verir; Telegram'da olduğumuzu platformdan anlarız
const TW = window.Telegram && Telegram.WebApp;
const WEB = new URLSearchParams(location.search).get("web") === "1";      // web sitesindeki canlı deneme
const tg = TW && !WEB && (TW.initData || (TW.platform && TW.platform !== "unknown") || window.TelegramWebviewProxy || parent !== window) ? TW : null;
const BOT = "kripto_nobetci_bot";
const API = ["https://data-api.binance.vision", "https://api.binance.com"];
const q = new URLSearchParams(location.search);
// Kişisel bilgi yalnız mavi düğmenin adresinde gelir. Profilden açılınca aynı kişinin bu telefondaki son bilgisi kullanılır
const KIM = ((tg && tg.initDataUnsafe || {}).user || {}).id;
const SON = (() => { try { return !q.get("d") && KIM && JSON.parse(localStorage.getItem("son:" + KIM)) || null; } catch (e) { return null; } })();
const V = (() => { try {
  const s = (q.get("d") || SON && SON.d || "").replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))));
} catch (e) { return {}; } })();
const KLAVYE = q.get("m") === "k" && !!tg;              // klavye düğmesinden açıldı: istek doğrudan bota gider
const dil = V.l || q.get("l") || (tg && tg.initDataUnsafe.user || {}).language_code || navigator.language || "tr";
const TR = dil.startsWith("tr");
const DK = (dil.split(/[-_]/)[0] || "en").toLowerCase();        // iki harfli dil kodu
const CEV = (!TR && typeof UYG !== "undefined" && UYG[DK]) || null;   // uygulama çevirisi; yoksa İngilizce kalır
const YER = TR ? "tr-TR" : CEV ? DK : "en-US";                  // sayı ve tarih biçimi
/** Çeviriyi İngilizce metinlerin üstüne yazar; çevrilmemiş anahtar İngilizce kalır. */
const kat = (o, y) => { for (const k in (y || {})) { const v = y[k];
    if (v && typeof v === "object" && !Array.isArray(v) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) Object.assign(o[k], v);
    else o[k] = v; } return o; };
document.documentElement.lang = TR ? "tr" : CEV ? DK : "en";
if (CEV && (DK === "ar" || DK === "fa")) document.documentElement.dir = "rtl";
const Y = TR ? {
  s4: "Menü", ucr: "Ücretsiz plan", pre: t => `Premium, ${t} tarihine kadar`, dk: n => `Fiyatların ${n} dakikada bir kontrol edilir.`, coin: "Coin", alarm: "Alarm", gec: "Premium'a geç",
  m: { portfolio: "Portföyüm", listing: "Listeleme alarmı", summary: "Günlük özet", premium: "Premium", invite: "Arkadaşını davet et", help: "Nasıl kullanılır", support: "Destek", suggest: "Öneri gönder", lang: "Dil değiştir", site: "Web sitesi", kanal: "Kanalımız" },
  mi: "Seçtiğin bölüm bot sohbetinde açılır.",
  s1: "Coin'lerim", s2: "Piyasa", s3: "Alarmlarım", ara: "Coin ara: BTC, PEPE…", hacim: "Hacim", artan: "Yükselenler", azalan: "Düşenler",
  bos1: "Henüz coin eklemedin", bos1a: "Piyasadan bir coin seç, çizgiyi istediğin fiyata sürükle. İlk alarmın hazır.", git: "Piyasaya bak",
  bos3: "Kurulu alarmın yok", bos3a: "Bir coin aç ve alarm çizgisini istediğin fiyata sürükle.", yok: "Bu adla bir coin bulunamadı. Kısaltmasını yaz, örneğin SOL.",
  hata: "Fiyatlar alınamadı. İnternetini kontrol et; sayfa kendisi yeniden deneyecek.", yuk: "Fiyatlar geliyor…", geri: "Geri",
  fiyat: "Hedef fiyat", yuzde: "Yüzde hareket", iki: "İki yön", yuk1: "Yükseliş", dus1: "Düşüş", surukle: "Çizgiyi sürükle ya da fiyatı yaz.",
  cta: (s, f) => `${s} ${f} olunca haber ver`, ctap: (s, n, d) => `${s} ${d === "u" ? "%" + n + " yükselince" : d === "d" ? "%" + n + " düşünce" : "%" + n + " oynayınca"} haber ver`,
  ipp: "Son 24 saatteki değişime bakılır.", uzak: (y, a) => `Şu anki fiyattan %${y} ${a ? "yukarıda" : "aşağıda"}.`, ayni: "Hedef şu anki fiyata çok yakın. Çizgiyi biraz kaydır.",
  adet: n => n + " alarm", hac: "hacim", sil: "Sil", r: ["24 saat", "7 gün", "30 gün"], graf: "Bu coin için grafik yok. Fiyatı yazarak alarm kurabilirsin.",
  dahasi: n => `${n} alarm daha var. Hepsi botta, Alarmlarım bölümünde.`, yon: { a: "üstüne çıkınca", b: "altına inince" }, p: { u: "yükselince", d: "düşünce", "": "oynayınca" }, diger: "özel alarm", bitti: "Bot sohbetinde Başlat'a dokun, alarmın kurulsun."
} : {
  s4: "Menu", ucr: "Free plan", pre: t => `Premium until ${t}`, dk: n => `Your prices are checked every ${n} min.`, coin: "Coins", alarm: "Alerts", gec: "Get Premium",
  m: { portfolio: "My portfolio", listing: "Listing alerts", summary: "Daily summary", premium: "Premium", invite: "Invite friends", help: "How it works", support: "Support", suggest: "Suggest an idea", lang: "Language", site: "Website" },
  mi: "The section you pick opens in the bot chat.",
  s1: "My coins", s2: "Market", s3: "My alerts", ara: "Search a coin: BTC, PEPE…", hacim: "Volume", artan: "Gainers", azalan: "Losers",
  bos1: "No coins yet", bos1a: "Pick a coin from the market and drag the line to the price you want. That's your first alert.", git: "See the market",
  bos3: "No alerts set", bos3a: "Open a coin and drag the alert line to the price you want.", yok: "No coin with that name. Type its ticker, for example SOL.",
  hata: "Couldn't load prices. Check your connection; the page will try again by itself.", yuk: "Loading prices…", geri: "Back",
  fiyat: "Target price", yuzde: "Percent move", iki: "Both ways", yuk1: "Up", dus1: "Down", surukle: "Drag the line or type a price.",
  cta: (s, f) => `Tell me when ${s} hits ${f}`, ctap: (s, n, d) => `Tell me when ${s} ${d === "u" ? "rises" : d === "d" ? "drops" : "moves"} ${n}%`,
  ipp: "Measured over the last 24 hours.", uzak: (y, a) => `${y}% ${a ? "above" : "below"} the current price.`, ayni: "The target is too close to the current price. Move the line a little.",
  adet: n => n + (n === 1 ? " alert" : " alerts"), hac: "volume", sil: "Delete", r: ["24 hours", "7 days", "30 days"], graf: "No chart for this coin. Type a price to set an alert.",
  dahasi: n => `${n} more alerts are in the bot, under My alerts.`, yon: { a: "goes above", b: "falls below" }, p: { u: "rises", d: "drops", "": "moves" }, diger: "custom alert", bitti: "Tap Start in the bot chat to set the alert."
};
if (CEV) kat(Y, CEV.Y);
// Kullanıcının coin'leri: {id, s, src, adr, p}; alarmları: {id, t, k, v, c, d}
const COIN = (V.t || []).map(([id, s, src, adr, p]) => ({ id, s, src, adr, p }));
const ALARM = (V.a || []).map(([id, t, k, v, c, d, r, e, z]) => ({ id, t, k, v, c, d, r, e, z }));
const F = {}, YOK = new Set();                    // anahtar -> {p, o, h, l, v}
let kur = 0, para = "USD", sekme = 0, sirala = "v", aranan = "", liste = null, acik = null, hata = false;
try { para = localStorage.getItem("para") === "TRY" ? "TRY" : "USD"; } catch (e) {}
const $ = s => document.querySelector(s), app = $("#app");
const E = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const say = (n, k) => new Intl.NumberFormat(YER, k).format(n);
function basamak(p) { return p >= 1000 ? 0 : p >= 100 ? 1 : p >= 1 ? 2 : Math.min(18, 2 - Math.floor(Math.log10(p || 1))); }
const birim = (n, c) => c === "TRY" ? (TR ? n + " ₺" : "₺" + n) : TR ? n + " $" : "$" + n;
const tam = p => say(p, { maximumFractionDigits: basamak(p), minimumFractionDigits: p >= 1 ? Math.min(2, basamak(p)) : 0 });
function fy(p, c = para) {            // çok küçük fiyatlarda sıfırlar sayıyla yazılır: 0,0₁₁185
  if (p == null) return "…";
  const m = /^(0[.,]0)(0{4,})(\d+)$/.exec(tam(p));
  return birim(m ? m[1] + String(m[2].length + 1).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]) + m[3] : tam(p), c);
}
const cev = p => p == null ? null : para === "TRY" ? (kur ? p * kur : null) : p;
const yz = f => f && f.o ? (f.p / f.o - 1) * 100 : null;
const yzH = y => y == null ? `<span class="yz"></span>` : `<span class="yz ${y >= 0 ? "art" : "dus"}">${y >= 0 ? "+" : "−"}${TR ? "%" : ""}${say(Math.abs(y), { maximumFractionDigits: 1, minimumFractionDigits: 1 })}${TR ? "" : "%"}</span>`;
const titre = t => { try { tg && tg.HapticFeedback[t === "ok" ? "notificationOccurred" : "selectionChanged"](t === "ok" ? "success" : undefined); } catch (e) {} };

async function al(yol) {
  for (const a of API) { try { const r = await fetch(a + yol); if (r.ok) return await r.json(); } catch (e) {} }
  throw new Error("ag");
}
const isle = r => { F[r.symbol.slice(0, -4)] = { p: +r.lastPrice, o: +r.openPrice, h: +r.highPrice, l: +r.lowPrice, v: +r.quoteVolume }; };
const SABIT = new Set(["USDC", "FDUSD", "TUSD", "USDP", "DAI", "EUR", "AEUR", "EURI", "USDE", "USD1", "XUSD", "BFUSD", "RLUSD", "USDS", "BUSD"]);
// Piyasa listesinde yalnız büyük coin'ler: 24 saatlik hacmi bunun altındakiler listelenmez.
// Piyasa durgunsa eşiği geçen çok az coin kalabilir; o zaman hacimce en büyük HAVUZ kadarı gösterilir.
// Arama bundan etkilenmez, aranan her coin bulunur.
const BUYUK = 5e7, HAVUZ = 60;
async function piyasa() {
  const d = await al("/api/v3/ticker/24hr?type=MINI"), sinir = Date.now() - 864e5;
  liste = []; liTaze = true;
  for (const r of d) {
    if (r.symbol === "USDTTRY") kur = +r.lastPrice; else if (r.symbol === "EURUSDT") eur = +r.lastPrice;
    const s = r.symbol.slice(0, -4);
    if (!r.symbol.endsWith("USDT") || !/^[A-Z0-9]{1,15}$/.test(s) || SABIT.has(s) || !+r.lastPrice || r.closeTime < sinir) continue;
    isle(r); liste.push(s);
  }
}
async function yenile() {
  try {
    if (sekme === 2 && !liTaze) await piyasa();
    else {
      const s = new Set([...POP, ...COIN.filter(c => c.src === "b").map(c => c.s)]);
      if (sekme === 2) gorunen().forEach(c => s.add(c));
      if (acik && acik.src === "b") s.add(acik.s);
      const ad = [...s].filter(x => !YOK.has(x)).slice(0, 90);
      const d = await ilkAl(ad) || await al("/api/v3/ticker/24hr?type=MINI&symbols=" + encodeURIComponent(JSON.stringify([...ad.map(x => x + "USDT"), "USDTTRY"])))
        .catch(() => Promise.all([...ad.map(x => x + "USDT"), "USDTTRY"].map(x => al("/api/v3/ticker/24hr?type=MINI&symbol=" + x).catch(() => (YOK.add(x.slice(0, -4)), null)))));
      let var_ = 0;
      for (const r of d) if (r) { var_ = 1; r.symbol === "USDTTRY" ? kur = +r.lastPrice : isle(r); }
      if (!var_) { YOK.clear(); throw new Error("bos"); }
    }
    tazelendi(); await dex(); hata = false;
  } catch (e) { hata = true; }
  acik ? guncelle() : ciz();
}
async function dex() {
  const ag = {};
  for (const c of acik && acik.adr && !acik.id ? [...COIN, acik] : COIN) if (c.src !== "b" && c.adr) (ag[c.src] = ag[c.src] || []).push(c);
  await Promise.all(Object.entries(ag).map(async ([a, cs]) => { try {
    const d = await (await fetch(`https://api.dexscreener.com/tokens/v1/${a}/${cs.map(c => c.adr).slice(0, 30).join(",")}`)).json();
    for (const c of cs) {
      const x = d.filter(p => p.baseToken.address.toLowerCase() === c.adr.toLowerCase()).sort((m, n) => ((n.liquidity || {}).usd || 0) - ((m.liquidity || {}).usd || 0))[0];
      if (x) { const y = (x.priceChange || {}).h24, p = +x.priceUsd; F[anahtar(c)] = { p, o: y == null ? null : p / (1 + y / 100), v: (x.volume || {}).h24 }; c.havuz = x.pairAddress; }
      const r = d.map(p => p.baseToken.address.toLowerCase() === c.adr.toLowerCase() && (p.info || {}).imageUrl).find(Boolean);      // DexScreener'in verdiği coin görseli (bottakiyle aynı)
      if (r && c.resim !== r) { c.resim = r; document.querySelectorAll(".logo[data-l]").forEach(l => { if (l.dataset.l === c.adr || (c.id && l.dataset.l === "i" + c.id)) { l.querySelector("img")?.remove(); const im = document.createElement("img"); im.src = r; im.alt = ""; im.referrerPolicy = "no-referrer"; im.onerror = () => im.remove(); l.append(im); } }); }
    } } catch (e) {} }));
}
const anahtar = c => c.src === "b" ? c.s : c.id ? "i" + c.id : "d" + c.adr;
const fiyat = c => F[anahtar(c)] || (c.p ? { p: c.p } : null);
function gorunen() {
  if (!liste) return [];
  if (aranan) return liste.filter(s => adUyar(s, aranan)).sort((a, b) => (b === aranan) - (a === aranan) || b.startsWith(aranan) - a.startsWith(aranan) || F[b].v - F[a].v).slice(0, 40);
  let l = liste.filter(s => F[s].v >= BUYUK);
  if (l.length < HAVUZ) l = [...liste].sort((a, b) => F[b].v - F[a].v).slice(0, HAVUZ);   // durgun piyasa: en büyük HAVUZ coin
  return l.sort((a, b) => sirala === "v" ? F[b].v - F[a].v : (sirala === "a" ? -1 : 1) * (yz(F[a]) - yz(F[b]))).slice(0, 40);
}
// fiyat iki satır: seçili para biriminde büyük, diğer para biriminde karşılığı küçük (~$47.570)
const fy2 = f => { if (!f || f.p == null) return ""; const o = para === "TRY" ? "USD" : "TRY"; if (o === "TRY" && !kur) return ""; return "~" + fy(o === "TRY" ? f.p * kur : f.p, o); };
const fiyatH = (k, f) => `<span class="fiyat2"><span class="fy${parla(k, f && f.p)}">${fy(cev(f && f.p))}</span><small class="fy2">${E(fy2(f))}</small></span>`;
function satir(s, f, alt, vurgu, k) {
  return `<button class="satir" data-ac="${E(k)}">${logo(s, k)}<span><b>${E(s)}</b><small${vurgu ? ' class="var"' : ""}>${E(alt)}</small></span>${fiyatH(k, f)}${yzH(yz(f))}</button>`;
}
const kisa = n => n == null ? "" : say(n * (para === "TRY" && kur ? kur : 1), { notation: "compact", maximumSignificantDigits: 3 }) + (para === "TRY" ? " ₺ " : " $ ") + Y.hac;
const tme = u => tg ? tg.openTelegramLink(u) : open(u, "_blank", "noopener");
const basili = b => `aria-pressed="${!!b}"`;
function ciz() {
  if (acik || !$("#liste") || (sekme === 4 && $("#liste").innerHTML && alt !== "portfolio")) return;
  const s = $("#sira"); if (s) { s.hidden = !!aranan; s.innerHTML = [["v", Y.hacim], ["a", Y.artan], ["d", Y.azalan]].map(([k, a]) => `<button data-sira="${k}" ${basili(sirala === k)}>${a}</button>`).join(""); }
  koy((hata ? `<p class="hata">${Y.hata}</p>` : "") + govde());
}

// ---- coin ekranı: alarm çizgisi ----
let g = null;                    // {mum, ara, hedef, tur, yuzde, yon, lo, hi}
const GECMIS = 300;              // çekilen mum sayısı; ekranda ARA'daki kadarı görünür, gerisi kaydırarak/uzaklaştırarak görülür
const ARA = [["1m", 72, "minute", 1, 1], ["5m", 72, "minute", 5, 1], ["30m", 72, "minute", 15, 2], ["1h", 72, "hour", 1, 1], ["4h", 72, "hour", 4, 1], ["12h", 60, "hour", 12, 1], ["1d", 60, "day", 1, 1], ["1w", 52, "day", 1, 7], ["1M", 24, "day", 1, 30]],
  ETK = TR ? ["1 dk", "5 dk", "30 dk", "1 sa", "4 sa", "12 sa", "24 sa", "1 hf", "1 ay"] : ["1m", "5m", "30m", "1h", "4h", "12h", "24h", "1w", "1M"], AG = { ethereum: "eth", polygon: "polygon_pos", avalanche: "avax" };
function gordu(y) { try { if (y) localStorage.surukledi = 1; return !!localStorage.surukledi; } catch (e) { return true; } }      // çizgi hareketi ipucu bir kez
async function ac(c) {
  acik = c; g = { mum: null, ara: 3, tur: "t", yuzde: 5, yon: "", hedef: null, yz: false, gor: 0, sol: 0, ac: 0 };
  $("#alt").hidden = true; scrollTo(0, 0);
  if (tg) tg.BackButton.show();
  app.innerHTML = `<div class="detay${gordu() ? "" : " ogret"}"><div class="bas"><h2><button class="geriok" data-geri aria-label="${T.geri}">${svg("geri")}</button>${logo(c.s, c.adr ? c : "")}${E(c.s)}</h2><p id="buyuk"></p><span id="degis"></span></div>
  <div class="grafik" id="grafik"><div class="cap" id="cap" hidden></div><button class="sifir" id="sifir" hidden aria-label="${TR ? "Görünümü sıfırla" : "Reset view"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><svg id="svg" preserveAspectRatio="none" aria-hidden="true"></svg><div class="tut" id="tut" role="slider" tabindex="0" aria-label="${Y.fiyat}"><em id="etiket"></em><i><svg viewBox="0 0 24 24" style="width:24px;height:24px" fill="#1b1500"><path d="M12 2a2 2 0 0 0-2 2v.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2v-5a7 7 0 0 0-5-6.7V4a2 2 0 0 0-2-2zm-2.5 18a2.5 2.5 0 0 0 5 0z"/></svg></i></div><p class="not" id="not" hidden>${Y.graf}</p></div>
  <div class="aralik" id="aralik">${ETK.map((a, i) => `<button data-ara="${i}" ${basili(i === g.ara)}>${a}</button>`).join("")}</div>
  <div id="czbar"></div><div id="gun"></div><div class="tur"><button data-tur="t" aria-pressed="true">${Y.fiyat}</button><button data-tur="p" aria-pressed="false">${Y.yuzde}</button><button data-tur="o" aria-pressed="false">${Z.gelismis}</button></div><div class="kur" id="kur"></div><div id="ek"></div><div id="bilgi"></div></div>`;
  ekCiz(); acilis();
  surukle(); if (typeof cizAc === "function") cizAc(); guncelle(); kurCiz(); bilgiYukle(c); await mumlar();
}
async function mumlar() {
  const c = acik, [ar, n, bir, kac, kat] = ARA[g.ara], no = g.ara;
  let m = [];
  try {
    if (c.src === "b") m = (await al(`/api/v3/klines?symbol=${c.s}USDT&interval=${ar}&limit=${GECMIS}`)).map(k => [+k[1], +k[2], +k[3], +k[4], +k[0]]);
    else if (c.havuz) m = grupla((await (await fetch(`https://api.geckoterminal.com/api/v2/networks/${AG[c.src] || c.src}/pools/${c.havuz}/ohlcv/${bir}?aggregate=${kac}&limit=${Math.min(1000, GECMIS * kat)}`)).json()).data.attributes.ohlcv_list.map(k => [+k[1], +k[2], +k[3], +k[4], +k[0] * 1e3]).reverse(), kat);
  } catch (e) {}
  m = m.filter(k => k.every(Number.isFinite) && k[3] > 0);
  if (acik !== c || g.ara !== no) return;
  g.mum = m; g.im = null; g.ac = g.gor = Math.min(n, m.length); g.sol = m.length - g.gor; g.yz = false; $("#not").hidden = m.length > 1; olcek(); cizgi(); if (g.goster) g.goster();
}
function grupla(l, k) {              // ince mumları k'lık gruplara birleştirir (en yeni mum sonda kalır)
  if (k < 2) return l;
  const r = [];
  for (let e = l.length; e > 0; e -= k) { const a = l.slice(Math.max(0, e - k), e); r.unshift([a[0][0], Math.max(...a.map(x => x[1])), Math.min(...a.map(x => x[2])), a[a.length - 1][3], a[0][4]]); }
  return r;
}
const simdi = () => (fiyat(acik) || {}).p;
function guncelle() {
  const f = fiyat(acik); if (!f || !$("#buyuk")) return;
  $("#buyuk").textContent = fy(cev(f.p)); $("#degis").innerHTML = yzH(yz(f)); gunAralik();
  if (g.hedef == null && f.p) { g.hedef = yuvarla(f.p * 1.05); olcek(); kurCiz(); }
  if (g.mum && g.mum.length) { const k = g.mum[g.mum.length - 1]; k[3] = f.p; k[1] = Math.max(k[1], f.p); k[2] = Math.min(k[2], f.p); }
  cizgi(); yaz();
}
function yuvarla(p) {                // görünen para biriminde okunaklı bir sayıya yuvarlar, dolar olarak saklar
  const x = cev(p); if (!x) return p;
  const a = Math.pow(10, Math.floor(Math.log10(x)) - 2) / 2, y = Math.round(x / a) * a;
  return p * y / x;
}
function olcek() {
  const p = simdi(); if (!p || g.yz) return;
  const L = g.mum ? g.mum.length : 0, gv = L > 1 ? g.mum.slice(Math.max(0, Math.floor(g.sol)), Math.min(L, Math.ceil(g.sol + g.gor))) : [], son = L < 2 || g.sol + g.gor >= L - 1;
  const m = gv.length ? gv : [[p, p, p, p]], a = Math.min(...m.map(k => k[2]), son ? p : Infinity), b = Math.max(...m.map(k => k[1]), son ? p : 0), k = Math.max((b - a) * .45, p * .06);
  g.lo = Math.max(0, Math.min(a - k, g.tur === "t" ? g.hedef * .985 : a - k)); g.hi = Math.max(b + k, g.tur === "t" ? g.hedef * 1.015 : 0);
  for (const x of kurulu()) { const v = x.k === "a" || x.k === "b" ? alDolar(x) : 0; if (v > p * .8 && v < p * 1.2) { g.lo = Math.min(g.lo, v * .985); g.hi = Math.max(g.hi, v * 1.015); } }      // yakındaki kurulu alarmlar da görünsün
}
function cizgi() {
  const kap = $("#grafik"); if (!kap || !g.hi) return;
  const w = kap.clientWidth, h = kap.clientHeight, y = p => h - (p - g.lo) / (g.hi - g.lo) * h, p = simdi(), u = w - 74;
  const m = g.mum && g.mum.length > 1 ? g.mum : [], gor = g.gor || Math.max(m.length, 1), sol = m.length ? g.sol : 0, dl = u / gor, gn = Math.max(1.6, Math.min(14, dl * .68));
  let fitil = ["", ""], govde = ["", ""];          // [yükselen, düşen]
  m.forEach((k, i) => {
    if (i < sol - 1 || i > sol + gor + 1) return;
    const t = +(k[3] < k[0]), x = (i - sol + .5) * dl, yu = y(Math.max(k[0], k[3])), ya = y(Math.min(k[0], k[3]));
    fitil[t] += `M${x.toFixed(1)} ${y(k[1]).toFixed(1)}V${y(k[2]).toFixed(1)}`;
    govde[t] += `M${(x - gn / 2).toFixed(1)} ${yu.toFixed(1)}h${gn.toFixed(1)}v${Math.max(1.2, ya - yu).toFixed(1)}h${(-gn).toFixed(1)}z`;
  });
  let xh = ""; const im = g.im && m.length ? g.im : null;
  if (im) {                                   // uzun basınca çıkan nişangâh: mumun tarihi, A-Y-D-K değerleri ve fiyat
    const i = Math.min(m.length - 1, Math.max(0, Math.floor(sol + im.x / dl))), cx = (i - sol + .5) * dl, yy = Math.min(h, Math.max(0, im.y)), pr = g.hi - yy / h * (g.hi - g.lo);
    xh = `<path d="M${cx.toFixed(1)} 0V${h}M0 ${yy.toFixed(1)}H${u}" stroke="#fff" stroke-opacity=".55" stroke-dasharray="3 4"/><rect x="${w - 76}" y="${(yy - 11).toFixed(1)}" width="72" height="22" rx="6" fill="#f2f4ff"/><text x="${w - 40}" y="${(yy + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#10112e">${E(fy(cev(pr)))}</text>`;
    capYaz(m[i]);
  }
  const cp = $("#cap"); if (cp) cp.hidden = !im;
  const yt = y(g.hedef), yp = y(p), s = $("#svg"), xs = m.length ? (m.length - 1 - sol + .5) * dl : u; s.setAttribute("viewBox", `0 0 ${w} ${h}`);
  // fiyat ölçeği: mumların sağında, mumlara karşılık gelen fiyatlar (zamana göre soldan sağa, fiyata göre alttan üste)
  const ham = (g.hi - g.lo) / 6, us = Math.pow(10, Math.floor(Math.log10(ham))), adim = ([1, 2, 2.5, 5, 10].find(k => ham <= k * us) || 10) * us, yakin = t => g.tur === "t" && Math.abs(t - yt) < 26;
  const YZ = 'font-size="11" font-weight="600" text-anchor="end" stroke="#070716" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';
  const rc = m.length && m[m.length - 1][0] > p ? "#ef5350" : "#26a69a";
  let eks = "";
  if (m.length) {                                  // alt eksen: dikey ızgara + saat/tarih (TradingView gibi)
    const n = Math.max(1, Math.ceil(80 / dl));
    for (let i = Math.ceil(sol / n) * n; i < sol + gor; i += n) {
      const k = m[i]; if (!k || !k[4]) continue; const xx = (i - sol + .5) * dl; if (xx < 22 || xx > u - 22) continue;
      const dd = new Date(k[4]), tx = g.ara <= 3 ? dd.toLocaleTimeString(YER, { hour: "2-digit", minute: "2-digit" }) : dd.toLocaleDateString(YER, { day: "2-digit", month: "short" });
      eks += `<path d="M${xx.toFixed(1)} 0V${h}" stroke="#fff" opacity=".06"/><text x="${xx.toFixed(1)}" y="${h - 5}" fill="#8b90c0" font-size="10.5" font-weight="600" text-anchor="middle" stroke="#070716" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${E(tx)}</text>`;
    }
  }
  if (adim > 0 && isFinite(adim)) for (let i = Math.ceil(g.lo / adim), v = i * adim; v <= g.hi && i < Math.ceil(g.lo / adim) + 12; v = ++i * adim) {
    const t = y(v); if (t < 10 || t > h - 8 || yakin(t) || Math.abs(t - yp) < 15) continue;
    eks += `<path d="M0 ${t.toFixed(1)}H${u}" stroke="#fff" opacity=".07"/><text x="${w - 6}" y="${(t + 4).toFixed(1)}" fill="#a3a9dc" ${YZ}>${E(fy(cev(v)))}</text>`;
  }
  if (!yakin(yp)) eks += `<rect x="${w - 76}" y="${(yp - 10).toFixed(1)}" width="72" height="20" rx="4" fill="${rc}"/><text x="${w - 40}" y="${(yp + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${E(fy(cev(p)))}</text>`;
  s.innerHTML = (g.tur === "t" ? `<rect x="0" y="${Math.min(yt, yp)}" width="${w}" height="${Math.abs(yt - yp)}" fill="#ffe11f" opacity=".1"/>` : "") +
    eks + `<path d="M0 ${yp}H${u}" stroke="${rc}" stroke-dasharray="3 3" opacity=".75"/><clipPath id="kp"><rect width="${u}" height="${h}"/></clipPath><g shape-rendering="crispEdges" clip-path="url(#kp)"><path d="${fitil[0]}" stroke="#26a69a" stroke-width="1.3" fill="none"/><path d="${fitil[1]}" stroke="#ef5350" stroke-width="1.3" fill="none"/><path d="${govde[0]}" fill="#26a69a"/><path d="${govde[1]}" fill="#ef5350"/></g>${alarmCizgi(w, y, yt)}${xh}<g class="isik">${xs < u ? "" : "<!--"}<circle cx="${xs.toFixed(1)}" cy="${yp}" r="5" fill="#fff"/>${xs < u ? "" : "-->"}</g>`;
  if (typeof cizCiz === "function") cizCiz(s, w, h, u, y, dl, sol, m);
  const t = $("#tut"); t.hidden = g.tur !== "t" || g.hedef == null || yt < -4 || yt > h + 4; t.style.top = yt + "px";
  $("#etiket").textContent = fy(cev(g.hedef)); t.setAttribute("aria-valuetext", fy(cev(g.hedef)));
}
function capYaz(k) {
  const d = k[4] ? new Date(k[4]) : null, yz = k[0] ? (k[3] - k[0]) / k[0] * 100 : 0, r = yz >= 0 ? "#26a69a" : "#ef5350", L = TR ? ["A", "Y", "D", "K"] : ["O", "H", "L", "C"], v = x => E(fy(cev(x)).replace(/\s?[$₺]\s?/, "").trim()),
    tarih = d && !isNaN(d) ? d.toLocaleString(YER, g.ara >= 6 ? { day: "2-digit", month: "short", year: "numeric" } : { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  $("#cap").innerHTML = `<b>${E(tarih)}</b> <span style="color:${r}">${yz >= 0 ? "+" : "−"}${say(Math.abs(yz), { maximumFractionDigits: 2 })}%</span><div>${[[0, L[0]], [1, L[1]], [2, L[2]], [3, L[3]]].map(([i, a]) => `<span><i>${a}</i> <em style="color:${r}">${v(k[i])}</em></span>`).join("")}</div>`;
}
function surukle() {
  const kap = $("#grafik"), P = new Map(); let mod = null, h0 = 0, off = 0, son = 0, B = null, t0 = null, zm = 0;
  const W = () => kap.clientWidth - 74, L = () => (g.mum ? g.mum.length : 0);
  const git = e => { const r = kap.getBoundingClientRect(), o = Math.min(1, Math.max(0, (e.clientY - off - r.top) / r.height));
    g.hedef = yuvarla(Math.max(g.hi - o * (g.hi - g.lo), simdi() * .01)); const t = Math.round(o * 40); if (t !== son) { son = t; titre(); } cizgi(); yaz(1); };
  const goster = g.goster = () => { const b = $("#sifir"); if (b) b.hidden = !(L() > 1 && (g.yz || Math.abs(g.gor - g.ac) > .5 || Math.abs(g.sol - (L() - g.ac)) > .5)); };
  const sinir = () => { const n = L(); g.gor = Math.min(Math.max(g.gor, Math.min(10, n)), n); g.sol = Math.min(Math.max(g.sol, 0), Math.max(0, n - g.gor * .8)); };
  const yeni = () => { olcek(); cizgi(); goster(); };
  const sifirla = () => { g.yz = false; g.im = null; g.gor = g.ac; g.sol = L() - g.gor; olcek(); cizgi(); goster(); };
  // yakınlaştırma: B başlangıç durumu, s ölçek, (ox,oy) parmakların yeni orta noktası — B.x/B.y'deki mum ve fiyat parmağın altında kalır
  const uygula = (B, s, ox, oy) => {
    if (L() < 2 || !simdi()) return;
    g.im = null;
    const h = kap.clientHeight, p = simdi(), fi = B.sol + B.x / (W() / B.gor), r0 = B.hi - B.lo, r1 = Math.min(Math.max(r0 / s, p * 1e-4), p * 20), pf = B.hi - B.y / h * r0;
    g.gor = B.gor / s; g.hi = pf + oy / h * r1; g.lo = Math.max(0, g.hi - r1); sinir(); g.sol = fi - ox / (W() / g.gor); g.yz = true; sinir(); yeni();
  };
  const konum = e => { const r = kap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const orta = () => { const [a, b] = [...P.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  const durum = o => ({ x: o.x, y: o.y, d: o.d, sol: g.sol, gor: g.gor, lo: g.lo, hi: g.hi });
  // Borsa uygulamalarındaki gibi: tek parmak kaydırır, iki parmak yakınlaştırır, kısa dokunuş ya da uzun basış nişangâhı açar.
  // Alarm çizgisi yalnız sarı çan simgesinden tutulup sürüklenir.
  kap.addEventListener("pointerdown", e => {
    if (e.target.closest("#sifir") || !g.hi || P.size >= 2) return;
    P.set(e.pointerId, konum(e)); kap.setPointerCapture(e.pointerId);
    if (P.size === 1) {
      if (g.tur === "t" && e.target.closest("#tut i") && !$("#tut").hidden) {
        mod = "alarm"; h0 = g.hedef; gordu(1); g.im = null;
        off = e.clientY - (kap.getBoundingClientRect().top + (g.hi - g.hedef) / (g.hi - g.lo) * kap.clientHeight); son = 0; cizgi();      // çan parmağın altında kalır, sıçramaz
      } else {
        mod = "bekle"; t0 = konum(e); B = durum({ ...t0, d: 1 });
        clearTimeout(zm); zm = setTimeout(() => { if (mod === "bekle" && L() > 1) { mod = "hac"; titre(); g.im = P.values().next().value; cizgi(); } }, 320);
      }
    } else {                                   // ikinci parmak: yakınlaştırma başlasın
      clearTimeout(zm); if (mod === "alarm") { g.hedef = h0; cizgi(); yaz(1); }
      mod = "iki"; g.im = null; B = durum(orta());
    }
  });
  kap.addEventListener("pointermove", e => {
    if (!P.has(e.pointerId)) return; const n = konum(e); P.set(e.pointerId, n);
    if (mod === "alarm") return git(e);
    if (mod === "bekle" && Math.hypot(n.x - t0.x, n.y - t0.y) > 8) { clearTimeout(zm); mod = "kay"; g.im = null; }
    if (mod === "kay" && L() > 1) {
      g.sol = B.sol - (n.x - B.x) / (W() / B.gor);
      if (g.yz) { const r = B.hi - B.lo, d = (n.y - B.y) / kap.clientHeight * r; g.hi = B.hi + d; g.lo = Math.max(0, B.lo + d); }
      sinir(); yeni();
    } else if (mod === "hac") { g.im = n; cizgi(); }
    else if (mod === "iki" && P.size === 2) { const o = orta(); uygula(B, o.d / B.d, o.x, o.y); }
  });
  const bit = e => {
    const son0 = P.get(e.pointerId); if (!P.delete(e.pointerId)) return;
    clearTimeout(zm);
    if (mod === "bekle" && son0 && L() > 1) { g.im = g.im ? null : son0; cizgi(); }      // kısa dokunuş: nişangâhı aç/kapat
    if (mod === "iki") mod = null;             // kalan parmak bir şeyi kaydırmasın
    if (!P.size) { if (mod === "alarm") { olcek(); cizgi(); } mod = null; }
  };
  kap.addEventListener("pointerup", bit); kap.addEventListener("pointercancel", bit);
  kap.addEventListener("wheel", e => { e.preventDefault(); const c = konum(e); uygula(durum({ ...c, d: 1 }), Math.exp(-e.deltaY * .0015), c.x, c.y); }, { passive: false });
  $("#sifir").addEventListener("click", sifirla);
  $("#tut").addEventListener("keydown", e => { const k = { ArrowUp: 1.005, ArrowDown: .995 }[e.key]; if (k) { e.preventDefault(); g.hedef = yuvarla(g.hedef * k); olcek(); cizgi(); yaz(1); } });
}
function kurCiz() {
  if (g.tur === "o") return gelismisCiz();
  $("#kur").innerHTML = g.tur === "t" ? `<label class="gir"><input id="hedef" inputmode="decimal" autocomplete="off" aria-label="${Y.fiyat}"><span>${para === "TRY" ? "₺" : "$"}</span></label>
    ${kayDugme()}<button class="ana" data-kur></button><p class="ipucu" id="ipucu"></p>`
    : `<div class="hizli">${[3, 5, 10, 25, 50].map(n => `<button data-yuz="${n}" ${basili(g.yuzde === n)}>${TR ? "%" + n : n + "%"}</button>`).join("")}</div>
    <div class="hizli">${[["", Y.iki], ["u", Y.yuk1], ["d", Y.dus1]].map(([k, a]) => `<button data-yon="${k}" ${basili(g.yon === k)}>${a}</button>`).join("")}</div><label class="gir kucuk"><input id="yuzkutu" inputmode="decimal" autocomplete="off" placeholder="${Z.kendi}" aria-label="${Z.kendi}" value="${[3, 5, 10, 25, 50].includes(g.yuzde) ? "" : say(g.yuzde)}"><span>%</span></label><button class="ana" data-kur></button><p class="ipucu" id="ipucu"></p>`;
  yaz(1);
}
const oku = s => { s = s.replace(/[^\d.,]/g, ""); if (TR) s = /,/.test(s) ? s.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(s) && !/^0/.test(s) ? s.replace(/\./g, "") : s; else s = s.replace(/,/g, ""); return +s || 0; };
function yaz(kutu) {
  const b = $("[data-kur]"), i = $("#ipucu"), p = simdi(); if (!b) return;
  if (g.tur === "o") return gelismisYaz(b, i);
  if (g.tur === "p") { b.textContent = Y.ctap(acik.s, g.yuzde, g.yon); b.disabled = false; i.textContent = Y.ipp; return; }
  const h = $("#hedef"); if (kutu && h && document.activeElement !== h && g.hedef) h.value = tam(cev(g.hedef));
  if (!g.hedef || !p || cev(p) == null) { b.disabled = true; b.textContent = Y.fiyat; return; }
  const o = (g.hedef / p - 1) * 100, yakin = Math.abs(o) < .1;
  b.disabled = yakin; b.textContent = Y.cta(acik.s, fy(cev(g.hedef)));
  i.textContent = yakin ? Y.ayni : Y.uzak(say(Math.abs(o), { maximumFractionDigits: 1 }), o > 0) + " " + Y.surukle;
}
const sade = n => { n = +n.toPrecision(7); let s = String(n); if (/e/.test(s)) s = n.toFixed(20); return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s; };
function gonder(o) {
  if (KLAVYE) { titre("ok"); tg.sendData(JSON.stringify(o)); return; }
  if (tg && B.k) return baglan(o);
  if (o.w || !/^(t|p|kk)$/.test(o.k)) { $("#ipucu") ? $("#ipucu").textContent = Z.klavye : 0; bildir(Z.klavye); return; }
  const kim = o.i ? "i" + o.i : "s" + o.s;
  const p = o.k === "kk" ? `ma_${kim}_k_${o.x}`
    : o.k === "t" ? `ma_${kim}_t${o.c === "TRY" ? "l" : "u"}_${o.x.replace(".", "d")}`
    : `ma_${kim}_p${o.d || "b"}_${o.x}`;
  const url = `https://t.me/${BOT}?start=${p}`;
  $("#ipucu").textContent = Y.bitti;
  if (tg) { titre("ok"); tg.openTelegramLink(url); setTimeout(() => tg.close(), 400); } else open(url, "_blank", "noopener");
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (ekTik(d, b)) return;
  if (d.sekme) { alt = null; if (tg) tg.BackButton.hide(); sekme = +d.sekme; aranan = ""; hata = false; scrollTo(0, 0); kabuk(); yenile(); }
  else if (d.para) { para = d.para; try { localStorage.setItem("para", para); } catch (x) {} kabuk(); }
  else if (d.menu) menu(d.menu);
  else if (d.sira) { sirala = d.sira; ciz(); }
  else if (d.ac) { titre(); const k = d.ac.slice(1); ac(d.ac[0] === "i" ? COIN.find(c => c.id === +k) : d.ac[0] === "d" ? DEX[+k] : COIN.find(c => c.src === "b" && c.s === k) || { s: k, src: "b" }); }
  else if ("geri" in d) geri();
  else if (d.ara) { g.ara = +d.ara; $("#aralik").querySelectorAll("button").forEach((x, i) => x.setAttribute("aria-pressed", i === g.ara)); mumlar(); }
  else if (d.tur) { g.yz = false; g.tur = d.tur; document.querySelectorAll("[data-tur]").forEach(x => x.setAttribute("aria-pressed", x.dataset.tur === g.tur)); olcek(); cizgi(); kurCiz(); }
  else if (d.kay) { g.yz = false; titre(); g.hedef = yuvarla(simdi() * (1 + d.kay / 100)); olcek(); cizgi(); yaz(1); }
  else if (d.yuz) { g.yuzde = +d.yuz; kurCiz(); }
  else if ("yon" in d) { g.yon = d.yon; kurCiz(); }
  else if (d.sil) gonder({ k: "x", a: +d.sil });
  else if ("kur" in d) gonder(Object.assign(kimlik(acik),
    g.tur === "o" && g.ne === "k" ? { k: "kk", x: kombSpec(g.kl || []) }
      : g.tur === "o" ? { k: "o", n: g.ne, x: g.nx }
      : g.tur === "t" ? { k: "t", x: sade(cev(g.hedef)), c: para }
      : { k: "p", x: String(g.yuzde), d: g.yon }));
});
document.addEventListener("input", e => {
  if (e.target.id === "ara") { aranan = e.target.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); ciz(); }
  if (e.target.id === "hedef") { const n = oku(e.target.value); if (n) { g.hedef = para === "TRY" ? n / kur : n; g.yz = false; olcek(); cizgi(); yaz(); } else $("[data-kur]").disabled = true; }
});
addEventListener("resize", () => acik && cizgi());
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#070716"); tg.setBackgroundColor("#070716"); tg.disableVerticalSwipes(); } catch (e) {} }
