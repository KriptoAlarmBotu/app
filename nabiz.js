"use strict";
// Piyasa havası, liste içi küçük grafikler, günün aralığı, grafikte kurulu alarmlar ve portföy dağılımı
const N = TR ? { bugun: "Piyasa bugün", yuk: n => `${n} coin yükselişte`, dus: n => `${n} coin düşüşte`, en: "Günün en çok yükselenleri", yokal: "Alarm yok", ekle: "Coin ekle", dip: "En düşük", tepe: "En yüksek", gun: "Son 24 saat", hac: "İşlem hacmi", kurulu: "Kurulu alarmların", dag: "Dağılım" }
  : { bugun: "Market today", yuk: n => `${n} coins up`, dus: n => `${n} coins down`, en: "Today's biggest gainers", yokal: "No alert", ekle: "Add a coin", dip: "Low", tepe: "High", gun: "Last 24 hours", hac: "Volume", kurulu: "Your alerts", dag: "Breakdown" };
if (CEV) kat(N, CEV.N);

// ---- ana ekran: piyasanın genel havası ----
let nbSaat = 0, nbYok = false;
async function nabizAl() {
  if (sekme !== 0 || acik || Date.now() - nbSaat < 3e5) return;
  nbSaat = Date.now();
  try { await piyasa(); nbYok = false; sakla(); } catch (e) { nbYok = !liste; nbSaat = Date.now() - 24e4; }
  if (sekme === 0) ciz();
}
function nabiz() {
  if (nbYok) return "";
  const l = (liste || []).filter(s => F[s].v > 1e6), a = l.filter(s => yz(F[s]) > 0).length, d = l.filter(s => yz(F[s]) < 0).length;
  const en = l.filter(s => F[s].v > 5e6 && yz(F[s]) > 0).sort((x, y) => yz(F[y]) - yz(F[x])).slice(0, 3);
  return `<section class="vit genis nabiz"><button data-sekme="2"><em>${N.bugun}</em><span class="iki"><strong class="art">${l.length ? N.yuk(a) : "…"}</strong><strong class="dus">${l.length ? N.dus(d) : ""}</strong></span><span class="hava"><i style="flex:${a || 1}"></i><i style="flex:${d || 1}"></i></span></button>` +
    (en.length ? `<p>${N.en}</p><div class="yildiz">${en.map(s => `<button data-ac="s${s}">${logo(s, "s" + s)}<span><strong>${s}</strong>${yzH(yz(F[s]))}</span></button>`).join("")}</div>` : "") + `</section>`;
}
const serit = () => COIN.length ? COIN.map(c => coinSimge(c.s, "i" + c.id, fiyat(c))).join("") : POP.slice(0, 6).map(s => coinSimge(s, "s" + s, F[s])).join("");

// ---- Coin'lerim: her satırda son 24 saatin küçük grafiği ----
const MINI = {};
async function miniAl() {
  if (sekme !== 1 || acik) return;
  const l = COIN.slice(0, 20).filter(c => (c.src === "b" || c.havuz) && !(MINI[c.id] && Date.now() - MINI[c.id].t < 6e5));
  for (const c of l) MINI[c.id] = { t: Date.now(), m: (MINI[c.id] || {}).m || [] };
  await Promise.all(l.map(async c => { try {
    MINI[c.id].m = c.src === "b" ? (await al(`/api/v3/klines?symbol=${c.s}USDT&interval=1h&limit=24`)).map(k => +k[4])
      : (await (await fetch(`https://api.geckoterminal.com/api/v2/networks/${AG[c.src] || c.src}/pools/${c.havuz}/ohlcv/hour?aggregate=1&limit=24`)).json()).data.attributes.ohlcv_list.map(k => k[4]).reverse();
  } catch (e) {} }));
  if (l.length && sekme === 1) ciz();
}
function coinListe() {
  return COIN.map(c => { const f = fiyat(c), n = ALARM.filter(a => a.t === c.id).length, h = (MINI[c.id] || {}).m || [], m = f && f.o && h.length > 2 ? [f.o, ...h.slice(1, -1), f.p] : h;
    const pf = (B.f || {})[c.id];                                   // portföyde adet varsa: kaç tane ve şu an kaç para
    const pfy = pf && f && f.p ? ` · ${sayTam(pf[0])} = ${fy(cev(pf[0] * f.p))}` : "";
    return `<button class="satir minili" data-ac="i${c.id}">${logo(c.s, "i" + c.id)}<span><b>${E(c.s)}</b><small${n ? ' class="var"' : ""}>${n ? Y.adet(n) : N.yokal}${pfy}</small></span><span class="mini">${kivilcim(m)}</span><span class="ikat"><span class="fy${parla("i" + c.id, f && f.p)}">${fy(cev(f && f.p))}</span>${yzH(yz(f))}</span></button>`; }).join("") +
    `<button class="satir ekli" data-hizli><i class="ekle" aria-hidden="true">+</i><span>${N.ekle}</span></button>`;
}

// ---- coin ekranı ----
function gunAralik() {
  const e = $("#gun"), f = fiyat(acik); if (!e || !f) return;
  if (!f.h || !f.l || f.h <= f.l) { e.innerHTML = f.v ? `<div class="gunu"><p><span>${N.gun}</span><b>${hacim(f.v)}</b></p></div>` : ""; return; }
  const o = Math.max(0, Math.min(100, (f.p - f.l) / (f.h - f.l) * 100));
  e.innerHTML = `<div class="gunu"><p><span>${N.dip}<b>${fy(cev(f.l))}</b></span><span>${N.tepe}<b>${fy(cev(f.h))}</b></span></p><div class="ray"><i style="left:${o.toFixed(1)}%"></i></div><p><span>${N.gun}</span><b>${hacim(f.v)}</b></p></div>`;
}
const hacim = v => `${N.hac}: ${birim(say(v * (para === "TRY" && kur ? kur : 1), { notation: "compact", maximumSignificantDigits: 3 }), para)}`;
const alDolar = a => a.c === "TRY" ? (kur ? a.v / kur : 0) : a.v;
const kurulu = () => acik && acik.id ? ALARM.filter(a => a.t === acik.id) : [];
function alarmCizgi(w, y, yt) {          // kurulu fiyat alarmları grafikte ince kesik çizgi olarak durur
  return kurulu().filter(a => a.k === "a" || a.k === "b").map(a => { const p = alDolar(a); if (!p || p < g.lo || p > g.hi) return ""; const t = y(p);
    return `<path d="M0 ${t.toFixed(1)}H${w}" stroke="#ffe11f" stroke-width="1.5" stroke-dasharray="7 6" opacity=".7"/>` + (g.tur === "t" && Math.abs(t - yt) < 30 ? "" : `<text x="18" y="${(t < 24 ? t + 17 : t - 6).toFixed(1)}" fill="#ffe11f" font-size="14" font-weight="600">${E(fy(p === a.v ? p : a.v, a.c === "TRY" ? "TRY" : "USD"))}</text>`); }).join("");
}
function kuruluKart() {
  const l = kurulu(); if (!l.length) return "";
  return `<h3 class="baslik">${N.kurulu}</h3>` + l.map(a => alarmSatir(a, kalan(a), acik)).join("");
}
function alarmSatir(a, k, c) {
  return `<button class="alarm" data-al="${a.id}">${logo(c.s, "i" + c.id)}<span><b>${E(c.s)}</b><small>${E(alarmNe(a))}</small><u>${E(alarmEk(a))}</u></span><span class="kal">${k ? k.y : ""}<small>${Z.ayar}</small></span>${k ? `<span class="cub"><i style="width:${Math.max(3, k.o * 100).toFixed(0)}%"></i></span>` : ""}</button>`;
}

// ---- portföy dağılımı ----
const PRENK = ["#00eaff", "#ff3df2", "#ffe11f", "#1dff9b", "#8f86ff"];
function dagilim(f, t) {
  const l = f.map(c => [c.s, B.f[c.id][0] * ((fiyat(c) || {}).p || 0) / (t || 1) * 100]).sort((a, b) => b[1] - a[1]); if (l.length < 2 || !t) return "";
  const ilk = l.slice(0, 5), kal = l.slice(5).reduce((a, x) => a + x[1], 0); if (kal) ilk.push([TR ? "Diğer" : "Other", kal]);
  const y = n => { const k = n < 1 && n > 0, s = k ? "1" : say(n, { maximumFractionDigits: 0 }); return E((k ? "<" : "") + (TR ? "%" + s : s + "%")); };
  return `<div class="hava kalin">${ilk.map((x, i) => `<i style="flex:${x[1].toFixed(2)};--r:${PRENK[i] || "#6a70a8"}"></i>`).join("")}</div><div class="acik">${ilk.map((x, i) => `<span style="--r:${PRENK[i] || "#6a70a8"}">${E(x[0])} <b>${y(x[1])}</b></span>`).join("")}</div>`;
}