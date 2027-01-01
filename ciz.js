"use strict";
// Premium grafik çizim araçları (TradingView "Çizimler" gibi): trend çizgisi, ışın, yatay/dikey çizgi, kanal, Fibonacci, dikdörtgen, ölçü, dirgen.
// Çizimler (zaman, fiyat) olarak saklanır; kaydırma, yakınlaştırma ve mum aralığı değişince grafiğe oturur. Hepsi aynı anda kullanılabilir.
const CZT = TR ? {
  btn: "Çizim", baslik: "Grafik çizimi", giris: "Bir coin seç, grafiğinde çizim araçlarını aç. Çizimler bu cihazda coin başına saklanır.",
  ara: "Coin ara", nokta: (n, t) => t === 1 ? "Grafiğe dokun" : `Dokun ya da sürükle: ${n}/${t}. nokta`, sec: "Taşımak için sürükle, köşelerden uzat",
  ipucu: "Bir araç seç, sonra grafiğe dokun", sil: "Sil", hepsi: "Hepsini sil", emin: "Emin misin?", renk: "Renk", mum: "mum",
  kilit: "Çizim araçları Premium'a özel", kd: "Trend çizgisi, Fibonacci, kanal ve daha fazlası. Hepsini aynı anda, istediğin coin'de kullan.", coin: "Coin'lerim", tum: "Bütün coin'ler", yok: "Sonuç yok"
} : {
  btn: "Draw", baslik: "Chart drawing", giris: "Pick a coin and open the drawing tools on its chart. Drawings are saved per coin on this device.",
  ara: "Search coins", nokta: (n, t) => t === 1 ? "Tap the chart" : `Tap or drag: point ${n} of ${t}`, sec: "Drag to move, pull the corners to resize",
  ipucu: "Pick a tool, then tap the chart", sil: "Delete", hepsi: "Clear all", emin: "Sure?", renk: "Color", mum: "bars",
  kilit: "Drawing tools are Premium", kd: "Trend lines, Fibonacci, channels and more. Use them all together on any coin.", coin: "My coins", tum: "All coins", yok: "No results"
};
const cs = (d, n = []) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/>${n.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join("")}</svg>`;
// [kod, gereken nokta, ad, simge]
const CZA = [
  ["tr", 2, TR ? "Trend çizgisi" : "Trend line", cs("M5 19L19 5", [[5, 19], [19, 5]])],
  ["ray", 2, TR ? "Işın" : "Ray", cs("M5 18L21 6", [[5, 18]])],
  ["ext", 2, TR ? "Uzatılmış çizgi" : "Extended line", cs("M3 20L21 4", [[8, 15.5], [16, 8.5]])],
  ["hor", 1, TR ? "Yatay çizgi" : "Horizontal line", cs("M3 12h18", [[12, 12]])],
  ["hray", 1, TR ? "Yatay ışın" : "Horizontal ray", cs("M6 12h15", [[6, 12]])],
  ["ver", 1, TR ? "Dikey çizgi" : "Vertical line", cs("M12 3v18", [[12, 12]])],
  ["cross", 1, TR ? "Kesişen çizgi" : "Cross line", cs("M3 12h18M12 3v18", [[12, 12]])],
  ["chan", 3, TR ? "Paralel kanal" : "Parallel channel", cs("M4 13L15 5M9 20L20 12", [[4, 13], [15, 5], [9, 20]])],
  ["fib", 2, TR ? "Fibonacci" : "Fib retracement", cs("M4 5h16M4 10h16M4 15h16M4 20h16")],
  ["rect", 2, TR ? "Dikdörtgen" : "Rectangle", cs("M5 7h14v10H5z")],
  ["olc", 2, TR ? "Ölçü" : "Measure", cs("M12 3v18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3")],
  ["pitch", 3, TR ? "Dirgen" : "Pitchfork", cs("M4 20L20 4M4 11L11 4M13 20L20 13", [[4, 20], [4, 11], [13, 20]])]
];
const CZR = ["#4d9bff", "#ffe11f", "#26a69a", "#ef5350", "#ff3df2", "#ffffff"], FIB = [0, .236, .382, .5, .618, .786, 1], EXT = 4000;
let CZ = null, CK = null, cizHemen = false;
Y.m.ciz = CZT.baslik;

// ---- saklama: cihazda (localStorage), olursa Telegram bulutunda da ----
const czAnah = () => "cz_" + String(anahtar(acik)).replace(/[^\w-]/g, "").slice(0, 100);
function czYukle() { try { const v = JSON.parse(localStorage.getItem(czAnah())); if (v && Array.isArray(v.l)) return { l: v.l, t: v.t || 0 }; } catch (e) {} return { l: [], t: 0 }; }
function czKaydet() {
  const v = JSON.stringify({ t: CZ.t = Date.now(), l: CZ.l });
  try { localStorage.setItem(czAnah(), v); } catch (e) {}
  try { if (tg && tg.CloudStorage && tg.isVersionAtLeast("6.9") && v.length < 3900) tg.CloudStorage.setItem(czAnah(), v); } catch (e) {}
}

// ---- koordinatlar ----
const czY = p => CK.h - (p - g.lo) / (g.hi - g.lo) * CK.h;
const v2px = v => [((v[0] - CK.m[0][4]) / CK.step - CK.sol + .5) * CK.dl, czY(v[1])];
const px2v = (x, y) => [Math.round(CK.m[0][4] + (CK.sol + x / CK.dl - .5) * CK.step), g.hi - y / CK.h * (g.hi - g.lo)];
const fiy = p => fy(cev(p));
function uzat(a, b, iki) {
  let dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.hypot(dx, dy) || 1; dx = dx / n * EXT; dy = dy / n * EXT;
  return [iki ? a[0] - dx : a[0], iki ? a[1] - dy : a[1], b[0] + dx, b[1] + dy];
}
// P: piksel noktaları → çizilecek parçalar (S), dikdörtgen (R), çokgen, yazılar
function czGeo(k, P) {
  const { u, h } = CK, S = [], [a, b, c] = P; let R = null, poly = null, T = "", tint = null;
  const fx = n => n.toFixed(1), pr = yy => g.hi - yy / h * (g.hi - g.lo);
  if (!a) return null;
  switch (k) {
    case "tr": if (b) S.push([a[0], a[1], b[0], b[1]]); break;
    case "ray": if (b) S.push(uzat(a, b, 0)); break;
    case "ext": if (b) S.push(uzat(a, b, 1)); break;
    case "hor": S.push([0, a[1], u, a[1]]); break;
    case "hray": S.push([a[0], a[1], u, a[1]]); break;
    case "ver": S.push([a[0], 0, a[0], h]); break;
    case "cross": S.push([0, a[1], u, a[1]], [a[0], 0, a[0], h]); break;
    case "rect": if (b) R = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]; break;
    case "chan": if (b) {
      S.push([a[0], a[1], b[0], b[1]]);
      if (c) { const dx = b[0] - a[0], sl = Math.abs(dx) > 1e-6 ? (b[1] - a[1]) / dx : 0, dy = c[1] - (a[1] + sl * (c[0] - a[0]));
        S.push([a[0], a[1] + dy, b[0], b[1] + dy]); poly = [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + dy], [a[0], a[1] + dy]]; }
    } break;
    case "fib": if (b) {
      const x1 = Math.min(a[0], b[0]), x2 = Math.max(Math.max(a[0], b[0]), x1 + 120);
      for (const l of FIB) { const yy = b[1] + (a[1] - b[1]) * l; S.push([x1, yy, x2, yy]);
        T += `<text x="${fx(x1 + 4)}" y="${fx(yy - 4)}" class="czt">${l} (${E(fiy(pr(yy)))})</text>`; }
      S.push([a[0], a[1], b[0], b[1], "d"]);
    } break;
    case "olc": if (b) {
      const pa = pr(a[1]), pb = pr(b[1]), df = pb - pa, yz = pa ? df / pa * 100 : 0, n = Math.round((b[0] - a[0]) / CK.dl), ar = df >= 0, ren = ar ? "#26a69a" : "#ef5350";
      R = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]; tint = ren; S.push([a[0], a[1], b[0], b[1], "d"]);
      const cx = R[0] + R[2] / 2, ty = ar ? R[1] - 34 : R[1] + R[3] + 6, y1 = ty + 14, y2 = ty + 27;
      T = `<rect x="${fx(cx - 62)}" y="${fx(ty)}" width="124" height="34" rx="5" fill="${ren}"/><text x="${fx(cx)}" y="${fx(y1)}" text-anchor="middle" class="czm">${ar ? "+" : "−"}${E(say(Math.abs(yz), { maximumFractionDigits: 2 }))}% (${E(fiy(Math.abs(df)).replace(/^[-−]/, ""))})</text><text x="${fx(cx)}" y="${fx(y2)}" text-anchor="middle" class="czm">${Math.abs(n)} ${CZT.mum}</text>`;
    } break;
    case "pitch": if (b) {
      if (c) { const mx = (b[0] + c[0]) / 2, my = (b[1] + c[1]) / 2; let dx = mx - a[0], dy = my - a[1]; const n = Math.hypot(dx, dy) || 1; dx = dx / n * EXT; dy = dy / n * EXT;
        S.push([a[0], a[1], a[0] + dx, a[1] + dy], [b[0], b[1], b[0] + dx, b[1] + dy], [c[0], c[1], c[0] + dx, c[1] + dy], [b[0], b[1], c[0], c[1], "d"]); }
      else S.push([a[0], a[1], b[0], b[1], "d"]);
    } break;
  }
  return { S, R, poly, T, tint };
}
function czSvg(k, col, P, sel) {
  const G = czGeo(k, P); if (!G) return ""; let s = "";
  const f = n => n.toFixed(1), w = sel ? 2.6 : 1.8;
  if (G.poly) s += `<path d="M${G.poly.map(p => f(p[0]) + " " + f(p[1])).join("L")}z" fill="${col}" opacity=".1"/>`;
  if (G.R) s += `<rect x="${f(G.R[0])}" y="${f(G.R[1])}" width="${f(G.R[2])}" height="${f(G.R[3])}" fill="${G.tint || col}" fill-opacity=".15" ${k === "rect" ? `stroke="${col}" stroke-width="${w}"` : ""}/>`;
  for (const q of G.S) s += `<path d="M${f(q[0])} ${f(q[1])}L${f(q[2])} ${f(q[3])}" stroke="${G.tint || col}" stroke-width="${w}" fill="none"${q[4] === "d" ? ' stroke-dasharray="4 4" opacity=".75"' : ""}/>`;
  s += G.T;
  if (sel) s += P.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="7" fill="#12143a" stroke="${col}" stroke-width="2.4"/>`).join("");
  return s;
}
function czYenile(s) {
  s = s || $("#svg"); if (!s || !CK || !CZ) return; const o = s.querySelector("#czg"); if (o) o.remove();
  let x = ""; for (const d of CZ.l) x += czSvg(d.k, d.c, d.p.map(v2px), d.i === CZ.sel);
  const c = CZ.cur; if (c) { const n = CZA.find(a => a[0] === c.k)[1], pv = c.pts.concat(c.f && c.pts.length < n ? [c.f] : []); x += czSvg(c.k, CZ.renk, pv.map(v2px), true); }
  s.insertAdjacentHTML("beforeend", `<g id="czg" clip-path="url(#kp)" font-size="11" font-weight="700">${x}</g>`);
}
function cizCiz(s, w, h, u, y, dl, sol, m) {      // cizgi() her çizişte çağırır
  CK = null; if (!CZ || !PRO || m.length < 2 || !isFinite(m[0][4])) return;
  const st = (m[m.length - 1][4] - m[0][4]) / (m.length - 1); if (!(st > 0) || !isFinite(st)) return;
  CK = { w, h, u, dl, sol, m, step: st }; czYenile(s);
}

// ---- dokunma ----
const dSeg = (px, py, a, b, c, d) => { const dx = c - a, dy = d - b, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - a) * dx + (py - b) * dy) / l)) : 0; return Math.hypot(px - a - t * dx, py - b - t * dy); };
function czVur(d, pt) {
  const G = czGeo(d.k, d.p.map(v2px)); if (!G) return false;
  if (G.R && pt[0] >= G.R[0] && pt[0] <= G.R[0] + G.R[2] && pt[1] >= G.R[1] && pt[1] <= G.R[1] + G.R[3]) return true;
  return G.S.some(q => dSeg(pt[0], pt[1], q[0], q[1], q[2], q[3]) < 16);
}
const czNokta = e => { const r = $("#grafik").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function czBitir() {
  const c = CZ.cur, n = CZA.find(a => a[0] === c.k)[1];
  const d = { i: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: c.k, p: c.pts.slice(0, n).map(v => [v[0], +v[1].toPrecision(9)]), c: CZ.renk };
  CZ.l.push(d); if (CZ.l.length > 60) CZ.l.shift(); CZ.sel = d.i; CZ.arac = null; CZ.cur = null; czKaydet(); titre("ok"); czBar(); czYenile();
}
function czDown(e) {
  if (!CZ || !PRO || !CK || !g.hi || e.target.closest("#sifir") || e.target.closest("#tut i")) return;
  const pt = czNokta(e); if (pt[0] > CK.u) return;
  if (CZ.arac) {
    e.stopImmediatePropagation(); if (!e.isPrimary) return;
    $("#grafik").setPointerCapture(e.pointerId); g.im = null; const v = px2v(pt[0], pt[1]);
    if (!CZ.cur) CZ.cur = { k: CZ.arac, pts: [], f: v };
    const ilk = CZ.cur.pts.length === 0; if (ilk) CZ.cur.pts.push(v); CZ.cur.f = v;
    CZ.dw = { id: e.pointerId, x: pt[0], y: pt[1], ilk, gez: false };
    if (CZA.find(a => a[0] === CZ.cur.k)[1] === 1) czBitir(); else czYenile();
    return;
  }
  const sec = CZ.sel && CZ.l.find(x => x.i === CZ.sel);
  const basla = (d, hi) => { e.stopImmediatePropagation(); $("#grafik").setPointerCapture(e.pointerId); CZ.sel = d.i; CZ.dw = { id: e.pointerId, x: pt[0], y: pt[1], d, hi, o: d.p.map(v2px), gez: false }; if (!CZ.ac) CZ.ac = true; czBar(); czYenile(); };
  if (sec) { const hi = sec.p.map(v2px).findIndex(q => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < 24); if (hi >= 0) return basla(sec, hi); }
  for (let i = CZ.l.length - 1; i >= 0; i--) if (czVur(CZ.l[i], pt)) return basla(CZ.l[i], -1);
  if (CZ.sel) { CZ.sel = null; czBar(); czYenile(); }
}
function czMove(e) {
  if (!CZ || !CK) return; const w = CZ.dw, pt = czNokta(e);
  if (w && e.pointerId === w.id) {
    if (Math.hypot(pt[0] - w.x, pt[1] - w.y) > 8) w.gez = true;
    if (CZ.cur) { CZ.cur.f = px2v(pt[0], pt[1]); if (w.ilk) { /* ilk nokta sabit */ } czYenile(); }
    else if (w.d && w.gez) {
      const dx = pt[0] - w.x, dy = pt[1] - w.y;
      if (w.hi >= 0) w.d.p[w.hi] = px2v(w.o[w.hi][0] + dx, w.o[w.hi][1] + dy);
      else w.d.p = w.o.map(q => px2v(q[0] + dx, q[1] + dy));
      czYenile();
    }
  } else if (!w && CZ.cur && CZ.cur.pts.length && e.pointerType === "mouse") { CZ.cur.f = px2v(pt[0], pt[1]); czYenile(); }
}
function czUp(e) {
  const w = CZ && CZ.dw; if (!w || e.pointerId !== w.id) return; CZ.dw = null;
  if (CZ.cur) {
    const v = px2v(...czNokta(e)), n = CZA.find(a => a[0] === CZ.cur.k)[1];
    if (!w.ilk || w.gez) CZ.cur.pts.push(v); CZ.cur.f = v;
    if (CZ.cur.pts.length >= n) czBitir(); else { czBar(); czYenile(); }
  } else if (w.d) { if (w.gez) { w.d.p = w.d.p.map(v => [Math.round(v[0]), +v[1].toPrecision(9)]); czKaydet(); } czYenile(); }
}
function czIptal() { if (CZ) { CZ.cur = null; CZ.dw = null; CZ.arac = null; } }

// ---- araç çubuğu ----
const CKIL = `<svg class="kil" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`;
function czBar() {
  const b = $("#czbar"); if (!b || !CZ) return;
  const sel = CZ.l.find(x => x.i === CZ.sel), a = CZA.find(x => x[0] === CZ.arac);
  const ip = a ? CZT.nokta((CZ.cur ? Math.min(CZ.cur.pts.length + 1, a[1]) : 1), a[1]) : sel ? CZT.sec : CZ.ac ? CZT.ipucu : "";
  b.innerHTML = `<div class="czust"><button class="czac" data-cza="ac" aria-pressed="${CZ.ac}">${cs("M4 20l1-4L17 4a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3")}${CZT.btn}${PRO ? "" : CKIL}</button><span class="czip">${E(ip)}</span></div>` +
    (CZ.ac ? `<div class="cztep" role="toolbar">${CZA.map(x => `<button data-czt="${x[0]}" aria-pressed="${CZ.arac === x[0]}">${x[3]}<span>${E(x[2])}</span></button>`).join("")}</div>` : "") +
    (CZ.ac && PRO && (sel || CZ.arac) ? `<div class="czalt">${CZR.map(c => `<button class="czr" data-czr="${c}" style="--c:${c}" aria-label="${CZT.renk}" aria-pressed="${(sel ? sel.c : CZ.renk) === c}"></button>`).join("")}${sel ? `<button class="czsil" data-cza="sil">${CZT.sil}</button>` : ""}</div>` : "") +
    (CZ.ac && PRO && CZ.l.length && !CZ.arac ? `<div class="czalt"><button class="czsil" data-cza="hepsi">${CZ.sil ? CZT.emin : CZT.hepsi}</button></div>` : "") +
    (CZ.kilit && !PRO ? `<div class="czkilit"><b>${CKIL}${CZT.kilit}</b><p>${CZT.kd}</p><button class="ana" data-menu="premium">${Y.gec}</button></div>` : "");
}
function cizAc() {                            // coin ekranı açılınca
  const c0 = acik, o = czYukle(); CZ = { l: o.l, t: o.t, ac: cizHemen, arac: null, cur: null, dw: null, sel: null, renk: CZR[0], kilit: false, sil: 0 }; cizHemen = false; CK = null;
  czBar(); const kap = $("#grafik");
  kap.addEventListener("pointerdown", czDown, true); kap.addEventListener("pointermove", czMove, true);
  kap.addEventListener("pointerup", czUp, true); kap.addEventListener("pointercancel", e => { if (CZ && CZ.dw && CZ.dw.id === e.pointerId) { CZ.dw = null; if (CZ.cur && CZ.cur.pts.length < 2) CZ.cur = null; czYenile(); } }, true);
  try {
    if (PRO && tg && tg.CloudStorage && tg.isVersionAtLeast("6.9")) tg.CloudStorage.getItem(czAnah(), (er, v) => {
      if (er || !v || acik !== c0 || !CZ) return;
      try { const j = JSON.parse(v); if (j.t > CZ.t && Array.isArray(j.l)) { CZ.l = j.l; CZ.t = j.t; try { localStorage.setItem(czAnah(), v); } catch (x) {} czBar(); czYenile(); } } catch (x) {}
    });
  } catch (e) {}
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.czsec) { const k = d.czsec.slice(1); cizHemen = true; titre(); ac(d.czsec[0] === "i" ? COIN.find(c => c.id === +k) : COIN.find(c => c.src === "b" && c.s === k) || { s: k, src: "b" }); return; }
  if (!CZ || !acik) return;
  if (d.cza === "ac") { titre(); CZ.ac = !CZ.ac; if (!CZ.ac) { czIptal(); CZ.sel = null; CZ.kilit = false; } czBar(); czYenile(); }
  else if (d.czt) {
    titre(); if (!PRO) { CZ.kilit = true; czBar(); return; }
    CZ.sel = null; CZ.cur = null; CZ.dw = null; CZ.arac = CZ.arac === d.czt ? null : d.czt; if (CZ.arac) g.im = null; czBar(); czYenile();
  } else if (d.czr) {
    titre(); const s = CZ.l.find(x => x.i === CZ.sel); CZ.renk = d.czr; if (s) { s.c = d.czr; czKaydet(); } czBar(); czYenile();
  } else if (d.cza === "sil") { titre(); CZ.l = CZ.l.filter(x => x.i !== CZ.sel); CZ.sel = null; czKaydet(); czBar(); czYenile(); }
  else if (d.cza === "hepsi") {
    titre(); if (!CZ.sil) { CZ.sil = 1; setTimeout(() => { if (CZ && CZ.sil) { CZ.sil = 0; czBar(); } }, 3000); }
    else { CZ.l = []; CZ.sel = null; CZ.sil = 0; czKaydet(); }
    czBar(); czYenile();
  }
});

// ---- ana ekran: "Çizim" aracı, coin seç ve grafiğini çizim moduyla aç ----
function czListe(q) {
  const a = q.toUpperCase().replace(/[İI]/g, "I").replace(/[^A-Z0-9 ]/g, "").trim(), uy = k => !a || adUyar(cvAd(k).toUpperCase(), a) || cvAd(k) === a;
  const satir = k => { const p = (cvFiyat(k) || {}).p; return `<button class="cvr" data-czsec="${E(k)}">${cvLogo(k)}<b>${E(cvIsim(k))}</b><small>${p ? fy(p, "USD") : ""}</small></button>`; };
  const bol = (ad, l) => l.length ? `<p class="czbaslik">${ad}</p>${l.map(satir).join("")}` : "";
  const hepsi = (liste ? [...liste].sort((x, y) => F[y].v - F[x].v) : POP).filter(s => !takipte(s)).map(s => "s" + s).filter(uy);
  if (a) hepsi.sort((x, y) => { const s = z => { const c = z.slice(1); return c === a ? 0 : (ADI[c] || "").startsWith(a) ? 1 : c.startsWith(a) ? 2 : 3; }; return s(x) - s(y); });
  return bol(CZT.coin, COIN.map(c => "i" + c.id).filter(uy)) + bol(CZT.tum, hepsi.slice(0, 60)) || `<div class="bos">${CZT.yok}</div>`;
}
EKRAN.ciz = () => PRO
  ? kart("", `<p class="czgiris">${CZT.giris}</p><div class="cvara czq">${BUY}<input id="czq" type="search" autocomplete="off" autocapitalize="characters" enterkeyhint="done" placeholder="${CZT.ara}" aria-label="${CZT.ara}"></div><div id="czl">${czListe("")}</div>`)
  : kart("", `<div class="czkilit"><b>${CKIL}${CZT.kilit}</b><p>${CZT.kd}</p><div class="cztep tam">${CZA.map(x => `<span class="czsoluk">${x[3]}<span>${E(x[2])}</span></span>`).join("")}</div><button class="ana" data-menu="premium">${Y.gec}</button></div>`);
document.addEventListener("input", e => { if (e.target.id === "czq") $("#czl").innerHTML = czListe(e.target.value); });
