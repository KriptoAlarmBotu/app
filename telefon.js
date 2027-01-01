"use strict";
// Telefon görünümü: ana ekran (widget'lar, coin şeridi, uygulama simgeleri), alt dock ve hızlı alarm çekmecesi.
const T = TR ? { ev: "Ana ekran", coin: "Coin'lerim", yeni: "Alarm kur", piyasa: "Piyasa", alarm: "Alarmlarım", yakin: "En yakın alarm", ilk: "İlk alarmını kur", ilka: "Coin seç, çizgiyi sürükle.",
  kaldi: n => `%${n} kaldı`, suan: "şu an", hangi: "Hangi coin için?", senin: "Coin'lerin", populer: "Popüler", ara: "Başka coin ara", ekle: "Ekle", pf: "Portföyüm", listen: "Listen boş", geri: "Geri", kapat: "Kapat", bul: "Coin ara" }
  : { ev: "Home", coin: "My coins", yeni: "New alert", piyasa: "Market", alarm: "Alerts", yakin: "Closest alert", ilk: "Set your first alert", ilka: "Pick a coin, drag the line.",
  kaldi: n => `${n}% to go`, suan: "now", hangi: "Which coin?", senin: "Your coins", populer: "Popular", ara: "Search another coin", ekle: "Add", pf: "My portfolio", listen: "Your list is empty", geri: "Back", kapat: "Close", bul: "Search" };
if (CEV) kat(T, CEV.T);
const IK = {
  ev: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", coin: "M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6L3.4 9.8l6-.8z", arti: "M12 5v14M5 12h14", buyutec: "M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.8 15.8L20.5 20.5", piyasa: "M4 20h16M7 16v-5M12 16V5M17 16V9",
  alarm: "M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21.5h4", geri: "M15 5l-7 7 7 7",
  portfolio: "M4 8h16v11H4zM9 8V5h6v3M4 13h16", listing: "M11 3l2.2 5.8L19 11l-5.8 2.2L11 19l-2.2-5.8L3 11l5.8-2.2zM19 16v5M16.5 18.5h5",
  summary: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4",
  premium: "M5 19h14M5 15.5L3.5 7.5 8.5 11 12 5l3.5 6 5-3.5-1.5 8z", invite: "M5 11.5h14V20H5zM4 7.5h16v4H4zM12 7.5V20M12 7.5c-5 0-4.5-4.5-2.5-4.5S12 7.5 12 7.5s.5-4.5 2.5-4.5S17 7.5 12 7.5",
  help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8M12 16.8v.1", support: "M4 5h16v11h-9l-5 4v-4H4zM8.5 10.5v.1M12 10.5v.1M15.5 10.5v.1",
  suggest: "M9.5 18h5M10.5 21h3M8.5 14a5.8 5.8 0 1 1 7 0c-.7.6-1 1.2-1 2h-5c0-.8-.3-1.4-1-2z", lang: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18",
  radar: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 12l5-5M12 7.5a4.5 4.5 0 1 0 4.5 4.5", kars: "M4 17l5-6 4 3 7-9M4 20h16", cevir: "M7 4v14M3.5 14.5L7 18l3.5-3.5M17 20V6M13.5 9.5L17 6l3.5 3.5", ciz: "M4 20l1-4L17 4a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3",
  site: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1", kanal: "M4 10v4h3l8 4V6l-8 4zM18.5 9c1.5 1.7 1.5 4.3 0 6",
  adm: "M4 7h8M18 7h2M4 17h2M12 17h8M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
};
const RENK = { portfolio: ["#ffb52e", "#ff6a00"], cevir: ["#12e6d0", "#007f9c"], ciz: ["#39d0ff", "#7a3bff"], radar: ["#ff6a3d", "#d4145a"], kars: ["#c6ff3d", "#1a9e5a"], listing: ["#1dff9b", "#00a86b"], summary: ["#ffe11f", "#ff9d00"], premium: ["#ff3df2", "#8b1dff"], invite: ["#ff5f8f", "#e0123f"], help: ["#00eaff", "#0077ff"],
  support: ["#3ddc6a", "#0b8f3f"], suggest: ["#ffd84d", "#e07b00"], lang: ["#4d9bff", "#2b2bff"], site: ["#9aa5ff", "#5a4bff"], kanal: ["#2ec9ff", "#0a6fd6"], adm: ["#8a90b8", "#3c4170"] };
const KISA = TR ? { portfolio: "Portföy", cevir: "Çevirici", ciz: "Çizim", radar: "Radar", kars: "Karşılaştır", listing: "Listeleme", summary: "Raporlar", premium: "Premium", invite: "Davet et", help: "Yardım", support: "Destek", suggest: "Öneri", lang: "Dil", site: "Web sitesi", kanal: "Kanal", adm: "Yönetici" }
  : { portfolio: "Portfolio", cevir: "Converter", ciz: "Drawing", radar: "Radar", kars: "Compare", listing: "Listings", summary: "Reports", premium: "Premium", invite: "Invite", help: "Help", support: "Support", suggest: "Ideas", lang: "Language", site: "Website", adm: "Admin" };
if (CEV) kat(KISA, CEV.KISA);
KISA.radar = L3("radar"); KISA.kars = L3("kars"); Y.m.radar = KISA.radar; Y.m.kars = KISA.kars;
if (!TR && typeof UYG2 !== "undefined" && UYG2[DK]) KISA.ciz = UYG2[DK].c[0];
const arabtn = () => `<button class="arabtn" data-ara2>${svg("buyutec")}<span>${Y.ara}</span></button>`;
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IK[k]}"/></svg>`;
const yuzdeYaz = (n, k = 1) => say(n, { maximumFractionDigits: k });

// Ekranı yerinde günceller: yalnız değişen yazılar yenilenir, logolar titremez
function isle2(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.dataset.l !== b.dataset.l || a.childNodes.length !== b.childNodes.length && !a.dataset.l || a.classList.contains("fy") && a.textContent !== b.textContent) return a.replaceWith(b);
  if (a.dataset.l) return;
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  const y = [...b.childNodes]; [...a.childNodes].forEach((c, i) => isle2(c, y[i]));
}
function koy(h) {
  const e = $("#liste"), t = document.createElement("template"); t.innerHTML = h;
  const a = [...e.children], b = [...t.content.children];
  if (!a.length || a.length !== b.length) e.innerHTML = h; else a.forEach((x, i) => isle2(x, b[i]));
  yilBar();
}

// ---- alarma ne kadar kaldı ----
function kalan(a) {              // {o: 0-1 doluluk, y: yazı, s: sıra}
  const c = COIN.find(x => x.id === a.t), f = c && fiyat(c); if (!f || !f.p) return null;
  if (a.k === "a" || a.k === "b") {
    const p = a.c === "TRY" ? (kur ? f.p * kur : 0) : f.p; if (!p) return null;
    const r = (a.v / p - 1) * 100 * (a.k === "a" ? 1 : -1); if (r < 0) return null;      // karşı tarafta: yeniden geçmesi beklenir
    return { o: 1 - Math.min(1, r / 15), y: T.kaldi(yuzdeYaz(r, r < 1 ? 2 : 1)), s: r };
  }
  const y = yz(f); if (a.k !== "p" || y == null) return null;
  const g = a.d === "u" ? y : a.d === "d" ? -y : Math.abs(y), r = Math.max(0, a.v - g);
  return { o: Math.max(0, Math.min(1, g / a.v)), y: T.kaldi(yuzdeYaz(r)), s: r };
}
function alarmGovde() {
  if (!ALARM.length) return `<div class="bos"><strong>${Y.bos3}</strong>${Y.bos3a}<br><button class="ana" data-hizli>${T.yeni}</button></div>${sabH()}`;
  return ALARM.map(a => [a, kalan(a)]).sort((x, y) => (x[1] ? x[1].s : 1e9) - (y[1] ? y[1].s : 1e9)).map(([a, k]) => { const c = COIN.find(x => x.id === a.t); return c ? alarmSatir(a, k, c) : ""; }).join("") + (V.x ? `<div class="bos">${Y.dahasi(V.x)}</div>` : "");
}

// ---- ana ekran ----
let btc = ESKI && ESKI.b || [], btcSaat = 0;
async function btcMum() {
  if (Date.now() - btcSaat < 3e5) return; btcSaat = Date.now();
  try { btc = (await al("/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=24")).map(k => +k[4]); if (sekme === 0) ciz(); } catch (e) { btcSaat = 0; }
}
function kivilcim(m) {
  if (m.length < 2) return "";
  const a = Math.min(...m), b = Math.max(...m), r = m[m.length - 1] >= m[0] ? "#1dff9b" : "#ff4570", d = m.map((v, i) => `${i ? "L" : "M"}${(i / (m.length - 1) * 160).toFixed(1)} ${(38 - (v - a) / (b - a || 1) * 32).toFixed(1)}`).join("");
  return `<svg class="cz" viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V44H0Z" fill="${r}" opacity=".16"/><path d="${d}" fill="none" stroke="${r}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}
const coinSimge = (s, k, f) => { let y = yz(f); if (y != null && Math.abs(y) < .05) y = 0; return `<button data-ac="${E(k)}" style="--h:${y == null ? "#30346f" : y >= 0 ? "#1dff9b" : "#ff4570"}">${logo(s, k)}<span>${E(s.slice(0, 8))}</span><small class="${y == null ? "" : y >= 0 ? "art" : "dus"}">${y == null ? "" : (y > 0 ? "+" : y < 0 ? "−" : "") + (TR ? "%" : "") + yuzdeYaz(Math.abs(y)) + (TR ? "" : "%")}</small></button>`; };
function evGovde() {
  const b = F.BTC, yk = ALARM.map(a => [a, kalan(a)]).filter(x => x[1]).sort((x, y) => x[1].s - y[1].s)[0], pf = COIN.filter(c => (B.f || {})[c.id]);
  let t = 0, m = 0, md = 0; for (const c of pf) { const h = B.f[c.id], p = (fiyat(c) || {}).p; if (p) { t += h[0] * p; if (h[1]) { m += h[0] * h[1]; md += h[0] * p; } } }
  const c = yk && COIN.find(x => x.id === yk[0].t);
  return acNot() + `<div class="vitrin"><button class="vit" data-ac="sBTC"><em>${logo("BTC", "sBTC")}Bitcoin</em><b>${fy(cev(b && b.p))}</b>${yzH(yz(b))}${kivilcim(btc)}</button>` +
    (yk ? `<button class="vit" data-al="${yk[0].id}"><em>${logo(c.s, "i" + c.id)}${T.yakin}</em><b>${E(c.s)}</b><u>${E(alarmNe(yk[0]))}</u><span class="cub"><i style="width:${Math.max(4, yk[1].o * 100).toFixed(0)}%"></i></span><span class="kal">${yk[1].y}</span></button>`
      : `<button class="vit" data-hizli><em>${T.alarm}</em><b>${ALARM.length ? Y.adet(ALARM.length + (V.x || 0)) : T.ilk}</b><u>${ALARM.length ? "" : T.ilka}</u><span class="kal" style="margin-top:auto">${T.yeni}</span></button>`) +
    (pf.length ? `<button class="vit genis" data-menu="portfolio"><em>${T.pf}</em><b>${fy(cev(t))}</b>${m ? kz(md - m, m) : ""}</button>` : "") + `</div>` + fngKart() +
    `${ALARM.length ? "" : sabH()}<p class="seritb">${COIN.length ? T.senin : T.populer}</p><div class="serit">${serit()}<button data-hizli><i class="ekle" aria-hidden="true">+</i><span>${T.ekle}</span></button></div><div class="vitrin alti">${nabiz()}</div>` +
    `<div class="simge">${Object.keys(KISA).filter(k => k !== "adm" || B.a).map(k => `<button class="im" data-menu="${k}"><i style="--r1:${RENK[k][0]};--r2:${RENK[k][1]}">${svg(k)}${k === "listing" && (B.l || []).length ? `<s>${B.l.length}</s>` : k === "invite" && (B.r || [0])[0] ? `<s>${B.r[0]}</s>` : ""}</i>${KISA[k]}</button>`).join("")}</div>` + hesapKart();
}
function hesapKart() {
  const h = V.p; if (!h) return "";
  const o = (a, n, m) => `<div class="olcu"><span>${a}</span><i style="--d:${Math.min(100, n / m * 100)}%"></i><b>${m > 9999 ? say(n) : say(n) + " / " + say(m)}</b></div>`;
  return `<section class="hesap"><strong>${h[0] ? (h[0] - Date.now() / 1e3 > 3e8 ? "Premium" : Y.pre(new Date(h[0] * 1e3).toLocaleDateString(YER))) : Y.ucr}</strong>${o(Y.coin, COIN.length, h[1])}${o(Y.alarm, ALARM.length + (V.x || 0), h[2])}<p class="ipucu">${Y.dk(h[3])}</p>${h[0] ? "" : `<button class="ana" data-menu="premium">${Y.gec}</button>`}</section>`;
}
const iskelet = () => `<div class="isk"></div>`.repeat(8);
function govde() {
  if (sekme === 0) return evGovde();
  if (sekme === 1) return COIN.length ? coinListe()
    : `<div class="bos"><strong>${Y.bos1}</strong>${Y.bos1a}<br><button class="ana" data-hizli>${T.yeni}</button></div>`;
  if (sekme === 2) { if (!liste) return hata ? "" : iskelet(); const g = gorunen(); return (g.length ? g.map(piyasaSatir).join("") : "") + dexSonuc(g.length); }
  return sekme === 4 ? menuGovde() : alarmGovde();
}
const gun = () => { const s = new Date().toLocaleDateString(YER, { weekday: TR ? "long" : "short", day: "numeric", month: TR ? "long" : "short" }); return s[0].toLocaleUpperCase(YER) + s.slice(1); };
function kabuk() {
  const n = $("#alt"), su = /^al:/.test(alt) ? 3 : sekme; n.hidden = sekme === 4; n.className = "alt dock";
  const d = (k, i) => `<button data-sekme="${i}"${su === i ? ' aria-current="page"' : ""}>${svg(k)}${T[k]}</button>`;
  n.firstElementChild.innerHTML = d("ev", 0) + d("coin", 1) + `<button class="arti" data-hizli>${svg("buyutec")}${T.bul}</button>` + d("piyasa", 2) + d("alarm", 3);
  app.innerHTML = `<header class="ust">${sekme === 4 ? `<button class="geriok" data-geri aria-label="${T.geri}">${svg("geri")}</button>` : ""}<h1>${sekme === 4 ? altBaslik() : sekme ? T[["", "coin", "piyasa", "alarm"][sekme]] : gun()}</h1><div class="para"${sekme === 4 && alt !== "portfolio" ? " hidden" : ""}><button data-para="USD" aria-label="USD" ${basili(para === "USD")}><i class="logo prb prb-USD" aria-hidden="true">$</i></button><button data-para="TRY" aria-label="TRY" ${basili(para === "TRY")}><i class="logo prb prb-TRY" aria-hidden="true">₺</i></button></div></header>` +
    (sekme === 2 ? `<input class="ara" id="ara" type="search" autocomplete="off" autocapitalize="characters" placeholder="${Y.ara}" aria-label="${Y.ara}" value="${E(aranan)}"><div class="sira" id="sira"></div>` : "") +
    (sekme === 0 ? arabtn() : "") + `<main id="liste"></main>`;
  ciz();
}
function acilis() { app.classList.remove("acil"); void app.offsetWidth; app.classList.add("acil"); setTimeout(() => app.classList.remove("acil"), 260); }
function ekranAc(k) { geldi = /^al:/.test(k) && sekme !== 0 ? 3 : sekme === 4 ? geldi : 0; sekme = 4; alt = k; S = {}; onay = null; if (tg) tg.BackButton.show(); kabuk(); acilis(); scrollTo(0, 0); cvAl(); }

// ---- hızlı alarm çekmecesi ----
const POP = ["BTC", "ETH", "SOL", "XRP", "BNB", "DOGE", "PEPE", "SUI"];
function cekmece() {
  kapat(); titre();
  const s = COIN.slice(0, 12), p = POP.filter(x => !COIN.some(c => c.src === "b" && c.s === x));
  document.body.insertAdjacentHTML("beforeend", `<div class="perde" data-kapat></div><section class="cekme" role="dialog" aria-label="${T.hangi}"><button class="tutamac" data-kapat aria-label="${T.kapat}"></button><h2>${T.hangi}</h2>${arabtn()}${s.length ? `<p>${T.senin}</p><div class="serit">${s.map(c => coinSimge(c.s, "i" + c.id, fiyat(c))).join("")}</div>` : ""}${p.length ? `<p>${T.populer}</p><div class="serit">${p.map(x => coinSimge(x, "s" + x, F[x])).join("")}</div>` : ""}</section>`);
  if (tg) tg.BackButton.show();
  cekKapat($(".cekme"));
}
// Çekmeceyi aşağı çekerek kapatma: içerik en üstteyken nereden tutulursa tutulsun çalışır
function cekKapat(c) {
  let y0 = null, dy = 0, t0 = 0;
  c.addEventListener("touchstart", e => { y0 = e.touches.length === 1 && c.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; t0 = Date.now(); }, { passive: true });
  c.addEventListener("touchmove", e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy < -6) { y0 = null; c.style.transform = ""; $(".perde").style.opacity = ""; return; }          // yukarı: olağan kaydırma
    if (dy < 6) return;
    e.preventDefault(); c.style.animation = "none"; c.style.transition = "none"; c.style.transform = `translateY(${dy}px)`;
    $(".perde").style.opacity = Math.max(.15, 1 - dy / c.offsetHeight);
  }, { passive: false });
  const bit = () => {
    if (y0 === null) return; y0 = null;
    if (dy < 6) return;
    c.style.transition = "transform .18s ease-out";
    if (dy > 90 || dy > 30 && dy / (Date.now() - t0) > .5) { titre(); c.style.transform = "translateY(105%)"; setTimeout(kapat, 170); }
    else { c.style.transform = ""; $(".perde").style.opacity = ""; }
  };
  c.addEventListener("touchend", bit); c.addEventListener("touchcancel", bit);
}
function kapat() { const c = $(".cekme"); if (!c) return false; c.remove(); $(".perde").remove(); if (tg && !acik && !alt) tg.BackButton.hide(); return true; }
function geri() {
  if (kapat()) return;
  if (acik) { acik = null; g = null; if (alt) sekme = 4; } else if (alt) { alt = null; sekme = geldi; }
  if (tg && !alt) tg.BackButton.hide();
  kabuk(); scrollTo(0, 0);
}
document.addEventListener("click", e => {          // yakalama aşaması: önce açılış noktası ve çekmece
  const b = e.target.closest("button,[data-kapat]"); if (!b) return;
  const r = b.getBoundingClientRect(), u = app.getBoundingClientRect();
  app.style.setProperty("--ox", r.left + r.width / 2 - u.left + "px"); app.style.setProperty("--oy", r.top + r.height / 2 + "px");
  if ("kapat" in b.dataset) return kapat();
  if ("hizli" in b.dataset) { e.stopPropagation(); return cekmece(); }
  if ("ara2" in b.dataset) { e.stopPropagation(); kapat(); acik = null; g = null; alt = null; sekme = 2; aranan = ""; kabuk(); yenile(); $("#ara").focus(); return; }
  if (b.closest(".cekme")) kapat();
}, true);
addEventListener("keydown", e => { if (e.key === "Escape") geri(); });
if (/SDK \d+; LOW\)/.test(navigator.userAgent)) document.body.classList.add("hafif");      // Telegram'ın yavaş telefon işareti

if (tg) tg.BackButton.onClick(geri);
const tazele = () => { if (sekme === 0) btcMum(); return yenile().then(() => { btcMum(); nabizAl(); miniAl(); cvAl(); }); };
kabuk(); tazele(); basla();
document.addEventListener("click", () => setTimeout(miniAl, 0));
setInterval(() => { if (!document.hidden) tazele(); }, 6000);
