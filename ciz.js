"use strict";
// Premium grafik çizim araçları (TradingView "Çizimler" gibi): trend çizgisi, ışın, yatay/dikey çizgi, kanal, Fibonacci, dikdörtgen, ölçü, dirgen.
// Çizimler (zaman, fiyat) olarak saklanır; kaydırma, yakınlaştırma ve mum aralığı değişince grafiğe oturur. Hepsi aynı anda kullanılabilir.
const CZT = TR ? {
  btn: "Çizim", baslik: "Grafik çizimi", giris: "Bir coin seç, grafiğinde çizim araçlarını aç. Çizimler bu cihazda coin başına saklanır.",
  ara: "Coin ara", nokta: (n, t) => t === 1 ? "Grafiğe dokun" : `Dokun ya da sürükle: ${n}/${t}. nokta`, sec: "Taşımak için sürükle, köşelerden uzat",
  ipucu: "Bir araç seç, sonra grafiğe dokun", sil: "Sil", hepsi: "Hepsini sil", emin: "Emin misin?", renk: "Renk", mum: "mum",
  sabB: "Hazır alarmlar", sabD: "{s} %{n} düşerse", sabU: "{s} %{n} yükselirse", alB: "Bu seviyeye alarm kur", ust: "Üst kenar", alt: "Alt kenar", simdi: "Şimdi", alTost: "Alarm fiyatı ayarlandı. Aşağıdaki düğmeyle kur.",
  gos: "Göstergeler", not: "Not", notYaz: "Notunu yaz", tamam: "Tamam", geri: "Geri al",
  kilit: "Çizim araçları Premium'a özel", kd: "Trend çizgisi, Fibonacci, kanal ve daha fazlası. Hepsini aynı anda, istediğin coin'de kullan.", coin: "Coin'lerim", tum: "Bütün coin'ler", yok: "Sonuç yok"
} : {
  btn: "Draw", baslik: "Chart drawing", giris: "Pick a coin and open the drawing tools on its chart. Drawings are saved per coin on this device.",
  ara: "Search coins", nokta: (n, t) => t === 1 ? "Tap the chart" : `Tap or drag: point ${n} of ${t}`, sec: "Drag to move, pull the corners to resize",
  ipucu: "Pick a tool, then tap the chart", sil: "Delete", hepsi: "Clear all", emin: "Sure?", renk: "Color", mum: "bars",
  sabB: "Ready-made alarms", sabD: "{s} drops {n}%", sabU: "{s} rises {n}%", alB: "Set an alarm at this level", ust: "Top edge", alt: "Bottom edge", simdi: "Now", alTost: "Alarm price set. Confirm with the button below.",
  gos: "Indicators", not: "Note", notYaz: "Write your note", tamam: "Done", geri: "Undo",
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
  ["not", 1, CZT.not, cs("M5 6h14v9H11l-4 3v-3H5z")],
  ["pitch", 3, TR ? "Dirgen" : "Pitchfork", cs("M4 20L20 4M4 11L11 4M13 20L20 13", [[4, 20], [4, 11], [13, 20]])]
];
const CZR = ["#4d9bff", "#ffe11f", "#26a69a", "#ef5350", "#ff3df2", "#ffffff"], FIB = [0, .236, .382, .5, .618, .786, 1], EXT = 4000;
let CZ = null, CK = null, cizHemen = false;
let GOS = { ma: 0, ema: 0, bb: 0, rsi: 0 }; try { Object.assign(GOS, JSON.parse(localStorage.getItem("gos")) || {}); } catch (e) {}
const GOSR = { ma: "#ffb52e", ema: "#39d0ff", bb: "#b06bff", rsi: "#8fb4ff" };
Y.m.ciz = CZT.baslik;

// ---- saklama: cihazda (localStorage), olursa Telegram bulutunda da ----
const czAnah = () => "cz_" + String(anahtar(acik)).replace(/[^\w-]/g, "").slice(0, 100);
function czYukle() { try { const v = JSON.parse(localStorage.getItem(czAnah())); if (v && Array.isArray(v.l)) return { l: v.l, t: v.t || 0 }; } catch (e) {} return { l: [], t: 0 }; }
function czKaydet() {
  const v = JSON.stringify({ t: CZ.t = Date.now(), l: CZ.l });
  try { localStorage.setItem(czAnah(), v); } catch (e) {}
  const an = czAnah(); clearTimeout(CZ.bt); CZ.bt = setTimeout(() => { try { if (tg && tg.CloudStorage && tg.isVersionAtLeast("6.9") && v.length < 3900) tg.CloudStorage.setItem(an, v); } catch (e) {} }, 900);
}

// ---- göstergeler: MA 20, EMA 20, Bollinger (20, 2) ana grafikte; RSI 14 altta ayrı şeritte ----
function czHesap(m) {
  const c = m.map(k => k[3]), n = c.length, r = {};
  if (GOS.ma || GOS.bb) {
    const ma = Array(n).fill(null), sd = Array(n).fill(null);
    for (let i = 19; i < n; i++) { let t = 0; for (let j = i - 19; j <= i; j++) t += c[j]; const a = t / 20; ma[i] = a; let v = 0; for (let j = i - 19; j <= i; j++) v += (c[j] - a) ** 2; sd[i] = Math.sqrt(v / 20); }
    r.ma = ma; r.sd = sd;
  }
  if (GOS.ema) { const e = Array(n).fill(null), k = 2 / 21; let p = null; for (let i = 0; i < n; i++) { p = p == null ? c[i] : c[i] * k + p * (1 - k); if (i >= 19) e[i] = p; } r.ema = e; }
  if (GOS.rsi) {
    const R = Array(n).fill(null); let ag = 0, al = 0;
    for (let i = 1; i < n; i++) { const d = c[i] - c[i - 1], u = Math.max(d, 0), dn = Math.max(-d, 0);
      if (i <= 14) { ag += u / 14; al += dn / 14; if (i === 14) R[i] = al ? 100 - 100 / (1 + ag / al) : 100; }
      else { ag = (ag * 13 + u) / 14; al = (al * 13 + dn) / 14; R[i] = al ? 100 - 100 / (1 + ag / al) : 100; } }
    r.rsi = R;
  }
  return r;
}
function czYol(a, f, gor0, gor1) {      // a: değer dizisi, f: değer→y; boşlukları atlar
  let d = "", acik_ = false;
  for (let i = Math.max(0, gor0); i <= gor1 && i < a.length; i++) {
    if (a[i] == null) { acik_ = false; continue; }
    const x = (i - CK.sol + .5) * CK.dl; d += (acik_ ? "L" : "M") + x.toFixed(1) + " " + f(a[i]).toFixed(1); acik_ = true;
  }
  return d;
}
function czGostSvg() {
  const I = CK.ind; if (!I) return ""; const i0 = Math.floor(CK.sol) - 1, i1 = Math.ceil(CK.sol + g.gor) + 1; let s = "", lg = "", x0 = 6;
  const yaz = (t, c) => { lg += `<text x="${x0}" y="13" fill="${c}" class="czl">${t}</text>`; x0 += t.length * 6.4 + 10; };
  if (GOS.bb && I.ma) {
    const up = I.ma.map((v, i) => v == null ? null : v + 2 * I.sd[i]), lo = I.ma.map((v, i) => v == null ? null : v - 2 * I.sd[i]);
    const pu = czYol(up, czY, i0, i1), pl = czYol(lo, czY, i0, i1);
    if (pu && pl) { const idx = []; for (let i = Math.max(0, i0); i <= i1 && i < up.length; i++) if (up[i] != null) idx.push(i); const X = i => ((i - CK.sol + .5) * CK.dl).toFixed(1);
      if (idx.length > 1) s += `<path d="M${idx.map(i => X(i) + " " + czY(up[i]).toFixed(1)).join("L")}L${idx.slice().reverse().map(i => X(i) + " " + czY(lo[i]).toFixed(1)).join("L")}z" fill="${GOSR.bb}" opacity=".08"/>`; }
    s += `<path d="${pu}" stroke="${GOSR.bb}" stroke-width="1.2" fill="none"/><path d="${pl}" stroke="${GOSR.bb}" stroke-width="1.2" fill="none"/>`; yaz("BB 20,2", GOSR.bb);
  }
  if (GOS.ma && I.ma) { s += `<path d="${czYol(I.ma, czY, i0, i1)}" stroke="${GOSR.ma}" stroke-width="1.6" fill="none"/>`; yaz("MA 20", GOSR.ma); }
  if (GOS.ema && I.ema) { s += `<path d="${czYol(I.ema, czY, i0, i1)}" stroke="${GOSR.ema}" stroke-width="1.6" fill="none"/>`; yaz("EMA 20", GOSR.ema); }
  return s + lg;
}
function czRsi() {
  const p = $("#rsip"); if (!p) return; const I = CK && CK.ind;
  if (!I || !I.rsi || !GOS.rsi) { p.hidden = true; return; }
  const w = CK.w, H = 84, y = v => 8 + (100 - v) / 100 * (H - 16), i0 = Math.floor(CK.sol) - 1, i1 = Math.ceil(CK.sol + g.gor) + 1, son = I.rsi.filter(v => v != null).pop();
  const HL = 'font-size="10" font-weight="700" text-anchor="end" stroke="#070716" stroke-width="3" stroke-linejoin="round" paint-order="stroke" fill="#8b90c0"';
  p.hidden = false; p.setAttribute("viewBox", `0 0 ${w} ${H}`);
  p.innerHTML = `<rect x="0" y="${y(70)}" width="${CK.u}" height="${y(30) - y(70)}" fill="${GOSR.rsi}" opacity=".07"/><path d="M0 ${y(70)}H${CK.u}M0 ${y(30)}H${CK.u}" stroke="#fff" opacity=".18" stroke-dasharray="3 4"/>` +
    `<clipPath id="rk"><rect width="${CK.u}" height="${H}"/></clipPath><path clip-path="url(#rk)" d="${czYol(I.rsi, y, i0, i1)}" stroke="${GOSR.rsi}" stroke-width="1.7" fill="none"/>` +
    `<text x="${w - 6}" y="${y(70) + 3}" ${HL}>70</text><text x="${w - 6}" y="${y(30) + 3}" ${HL}>30</text><text x="6" y="13" class="czl" fill="${GOSR.rsi}">RSI 14${son != null ? " · " + son.toFixed(1) : ""}</text>`;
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
function czGeo(k, P, x, col) {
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
    case "not": { const t = x || CZT.not, wd = Math.min(230, t.length * 6.9 + 18); R = [a[0], a[1] - 24, wd, 22];
      T = `<rect x="${fx(R[0])}" y="${fx(R[1])}" width="${fx(wd)}" height="22" rx="5" fill="${col}"/><circle cx="${fx(a[0])}" cy="${fx(a[1])}" r="3" fill="${col}"/><text x="${fx(a[0] + 9)}" y="${fx(a[1] - 9)}" class="czn">${E(t)}</text>`; } break;
    case "pitch": if (b) {
      if (c) { const mx = (b[0] + c[0]) / 2, my = (b[1] + c[1]) / 2; let dx = mx - a[0], dy = my - a[1]; const n = Math.hypot(dx, dy) || 1; dx = dx / n * EXT; dy = dy / n * EXT;
        S.push([a[0], a[1], a[0] + dx, a[1] + dy], [b[0], b[1], b[0] + dx, b[1] + dy], [c[0], c[1], c[0] + dx, c[1] + dy], [b[0], b[1], c[0], c[1], "d"]); }
      else S.push([a[0], a[1], b[0], b[1], "d"]);
    } break;
  }
  return { S, R, poly, T, tint };
}
function czSvg(k, col, P, sel, x) {
  const G = czGeo(k, P, x, col); if (!G) return ""; let s = "";
  const f = n => n.toFixed(1), w = sel ? 2.6 : 1.8;
  if (G.poly) s += `<path d="M${G.poly.map(p => f(p[0]) + " " + f(p[1])).join("L")}z" fill="${col}" opacity=".1"/>`;
  if (G.R && k !== "not") s += `<rect x="${f(G.R[0])}" y="${f(G.R[1])}" width="${f(G.R[2])}" height="${f(G.R[3])}" fill="${G.tint || col}" fill-opacity=".15" ${k === "rect" ? `stroke="${col}" stroke-width="${w}"` : ""}/>`;
  for (const q of G.S) s += `<path d="M${f(q[0])} ${f(q[1])}L${f(q[2])} ${f(q[3])}" stroke="${G.tint || col}" stroke-width="${w}" fill="none"${q[4] === "d" ? ' stroke-dasharray="4 4" opacity=".75"' : ""}/>`;
  s += G.T;
  if (sel) s += P.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="7" fill="#12143a" stroke="${col}" stroke-width="2.4"/>`).join("");
  return s;
}
function czYenile(s) {
  s = s || $("#svg"); if (!s || !CK || !CZ) return; const o = s.querySelector("#czg"); if (o) o.remove();
  let x = czGostSvg(); for (const d of CZ.l) x += czSvg(d.k, d.c, d.p.map(v2px), d.i === CZ.sel, d.x);
  const c = CZ.cur; if (c) { const n = CZA.find(a => a[0] === c.k)[1], pv = c.pts.concat(c.f && c.pts.length < n ? [c.f] : []); x += czSvg(c.k, CZ.renk, pv.map(v2px), true); }
  s.insertAdjacentHTML("beforeend", `<g id="czg" clip-path="url(#kp)" font-size="11" font-weight="700">${x}</g>`);
}
function cizCiz(s, w, h, u, y, dl, sol, m) {      // cizgi() her çizişte çağırır
  CK = null; const rp = $("#rsip"); if (rp) rp.hidden = true; if (!CZ || !PRO || m.length < 2 || !isFinite(m[0][4])) return;
  const st = (m[m.length - 1][4] - m[0][4]) / (m.length - 1); if (!(st > 0) || !isFinite(st)) return;
  CK = { w, h, u, dl, sol, m, step: st, ind: (GOS.ma || GOS.ema || GOS.bb || GOS.rsi) ? czHesap(m) : null }; czYenile(s); czRsi();
}

// ---- dokunma ----
const dSeg = (px, py, a, b, c, d) => { const dx = c - a, dy = d - b, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - a) * dx + (py - b) * dy) / l)) : 0; return Math.hypot(px - a - t * dx, py - b - t * dy); };
function czVur(d, pt) {
  const G = czGeo(d.k, d.p.map(v2px), d.x, d.c); if (!G) return false;
  if (G.R && pt[0] >= G.R[0] && pt[0] <= G.R[0] + G.R[2] && pt[1] >= G.R[1] && pt[1] <= G.R[1] + G.R[3]) return true;
  return G.S.some(q => dSeg(pt[0], pt[1], q[0], q[1], q[2], q[3]) < 16);
}
const czNokta = e => { const r = $("#grafik").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const czU = () => { CZ.u.push(JSON.stringify(CZ.l)); if (CZ.u.length > 30) CZ.u.shift(); };
function czBitir() {
  const c = CZ.cur, n = CZA.find(a => a[0] === c.k)[1];
  const d = { i: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: c.k, p: c.pts.slice(0, n).map(v => [v[0], +v[1].toPrecision(9)]), c: CZ.renk };
  if (c.k === "not") d.x = "";
  czU(); CZ.l.push(d); if (CZ.l.length > 60) CZ.l.shift(); CZ.sel = d.i; CZ.arac = null; CZ.cur = null; czKaydet(); titre("ok"); czBar(); czYenile(); if (d.k === "not") { const i = $("#cznot"); if (i) i.focus(); }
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
  const basla = (d, hi) => { e.stopImmediatePropagation(); $("#grafik").setPointerCapture(e.pointerId); CZ.sel = d.i; CZ.dw = { id: e.pointerId, x: pt[0], y: pt[1], d, hi, o: d.p.map(v2px), gez: false, snap: JSON.stringify(CZ.l) }; if (!CZ.ac) CZ.ac = true; czBar(); czYenile(); };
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
  } else if (w.d) { if (w.gez) { CZ.u.push(w.snap); if (CZ.u.length > 30) CZ.u.shift(); w.d.p = w.d.p.map(v => [Math.round(v[0]), +v[1].toPrecision(9)]); czKaydet(); } czYenile(); }
}
function czIptal() { if (CZ) { CZ.cur = null; CZ.dw = null; CZ.arac = null; } }

// ---- seçili çizimin fiyat seviyelerinden alarm ----
function czSev(d) {
  const [a, b, c] = d.p, f = p => [CZT.simdi, p], son = g.mum && g.mum.length ? g.mum[g.mum.length - 1][4] : 0, o = [];
  const ey = (q, t) => q[1] + (b[1] - a[1]) / (b[0] - a[0]) * (t - q[0]);
  if (d.k === "hor" || d.k === "hray" || d.k === "cross") o.push(["", a[1]]);
  else if (["tr", "ray", "ext", "chan"].includes(d.k) && b && b[0] !== a[0]) {
    const n = ey(a, son); o.push([CZT.simdi, n]);
    if (d.k === "chan" && c) o.push([CZT.simdi + " 2", n + (c[1] - ey(a, c[0]))]);
  } else if (d.k === "fib" && b) for (const l of [.382, .5, .618, .786]) o.push([String(l), b[1] + (a[1] - b[1]) * l]);
  else if (d.k === "rect" && b) o.push([CZT.ust, Math.max(a[1], b[1])], [CZT.alt, Math.min(a[1], b[1])]);
  return o.filter(x => isFinite(x[1]) && x[1] > 0);
}
// ---- araç çubuğu ----
const CKIL = `<svg class="kil" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`;
function czBar() {
  const b = $("#czbar"); if (!b || !CZ) return;
  const sel = CZ.l.find(x => x.i === CZ.sel), a = CZA.find(x => x[0] === CZ.arac);
  const ip = a ? CZT.nokta((CZ.cur ? Math.min(CZ.cur.pts.length + 1, a[1]) : 1), a[1]) : sel ? CZT.sec : CZ.ac ? CZT.ipucu : "";
  b.innerHTML = `<div class="czust"><button class="czac" data-cza="ac" aria-pressed="${CZ.ac}">${cs("M4 20l1-4L17 4a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3")}${CZT.btn}${PRO ? "" : CKIL}</button><span class="czip">${E(ip)}</span><button class="czpl" data-pay="ch" aria-label="${E(L3("pay"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg>${E(L3("pay"))}</button></div>` +
    (CZ.ac ? `<div class="cztep" role="toolbar">${CZA.map(x => `<button data-czt="${x[0]}" aria-pressed="${CZ.arac === x[0]}">${x[3]}<span>${E(x[2])}</span></button>`).join("")}</div>` : "") +
    (CZ.ac && PRO && (sel || CZ.arac) ? `<div class="czalt">${CZR.map(c => `<button class="czr" data-czr="${c}" style="--c:${c}" aria-label="${CZT.renk}" aria-pressed="${(sel ? sel.c : CZ.renk) === c}"></button>`).join("")}${sel ? `<button class="czsil" data-cza="sil">${CZT.sil}</button>` : ""}</div>` : "") +
    (CZ.ac && PRO && (CZ.l.length || CZ.u.length || CZ.cur) ? `<div class="czalt">${CZ.l.length && !CZ.arac ? `<button class="czsil" data-cza="hepsi">${CZ.sil ? CZT.emin : CZT.hepsi}</button>` : ""}<button class="czgeri" data-cza="geri" ${CZ.u.length || CZ.cur ? "" : "disabled"}>${cs("M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12")}${CZT.geri}</button></div>` : "") +
    (CZ.ac && PRO && sel && sel.k === "not" ? `<div class="cznot"><input id="cznot" maxlength="40" autocomplete="off" placeholder="${E(CZT.notYaz)}" value="${E(sel.x || "")}"><button class="ana" data-cza="tamam">${CZT.tamam}</button></div>` : "") +
    (CZ.ac && PRO && sel && czSev(sel).length ? `<div class="czal"><span>${CZT.alB}</span>${czSev(sel).map(([a, p]) => `<button data-czal="${p}">${a ? E(a) + " · " : ""}${E(fiy(p))}</button>`).join("")}</div>` : "") +
    (CZ.ac ? `<div class="czgos"><span>${CZT.gos}</span>${[["ma", "MA 20"], ["ema", "EMA 20"], ["bb", "Bollinger"], ["rsi", "RSI 14"]].map(([k, a]) => `<button data-czg="${k}" style="--c:${GOSR[k]}" aria-pressed="${!!(PRO && GOS[k])}">${a}</button>`).join("")}</div>` : "") +
    (CZ.kilit && !PRO ? `<div class="czkilit"><b>${CKIL}${CZT.kilit}</b><p>${CZT.kd}</p><button class="ana" data-menu="premium">${Y.gec}</button></div>` : "");
}
function cizAc() {                            // coin ekranı açılınca
  { const k = $("#grafik"); if (k && !$("#rsip")) k.insertAdjacentHTML("afterend", '<svg id="rsip" class="rsip" hidden preserveAspectRatio="none" aria-hidden="true"></svg>'); }
  const c0 = acik, o = czYukle(); CZ = { u: [], l: o.l, t: o.t, ac: cizHemen, arac: null, cur: null, dw: null, sel: null, renk: CZR[0], kilit: false, sil: 0 }; cizHemen = false; CK = null;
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
  if (d.sab) { const [sm, n, y] = d.sab.split("|"); titre(); ac(COIN.find(c => c.src === "b" && c.s === sm) || { s: sm, src: "b" }); g.tur = "p"; g.yuzde = +n; g.yon = y;
    document.querySelectorAll("[data-tur]").forEach(x => x.setAttribute("aria-pressed", x.dataset.tur === "p")); kurCiz(); const kk = $("#kur"); if (kk) kk.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (!CZ || !acik) return;
  if (d.czal) { titre(); g.tur = "t"; g.hedef = +d.czal; g.yz = false; document.querySelectorAll("[data-tur]").forEach(x => x.setAttribute("aria-pressed", x.dataset.tur === "t")); olcek(); cizgi(); kurCiz(); const kk = $("#kur"); if (kk) kk.scrollIntoView({ behavior: "smooth", block: "center" }); bildir(CZT.alTost); return; }
  if (d.czg) { titre(); if (!PRO) { CZ.kilit = true; czBar(); return; } GOS[d.czg] = GOS[d.czg] ? 0 : 1; try { localStorage.setItem("gos", JSON.stringify(GOS)); } catch (x) {} czBar(); cizgi(); return; }
  if (d.cza === "geri") {
    titre();
    if (CZ.cur && CZ.cur.pts.length) { CZ.cur.pts.pop(); if (!CZ.cur.pts.length) CZ.cur = null; else CZ.cur.f = CZ.cur.pts[CZ.cur.pts.length - 1]; }
    else if (CZ.u.length) { CZ.l = JSON.parse(CZ.u.pop()); if (!CZ.l.some(x => x.i === CZ.sel)) CZ.sel = null; CZ.nu = null; CZ.sil = 0; czKaydet(); }
    czBar(); czYenile(); return;
  }
  if (d.cza === "tamam") { const i = $("#cznot"); if (i) i.blur(); CZ.sel = null; czBar(); czYenile(); return; }
  if (d.cza === "ac") { titre(); CZ.ac = !CZ.ac; if (!CZ.ac) { czIptal(); CZ.sel = null; CZ.kilit = false; } czBar(); czYenile(); }
  else if (d.czt) {
    titre(); if (!PRO) { CZ.kilit = true; czBar(); return; }
    CZ.sel = null; CZ.cur = null; CZ.dw = null; CZ.arac = CZ.arac === d.czt ? null : d.czt; if (CZ.arac) g.im = null; czBar(); czYenile();
  } else if (d.czr) {
    titre(); const s = CZ.l.find(x => x.i === CZ.sel); CZ.renk = d.czr; if (s && s.c !== d.czr) { czU(); s.c = d.czr; czKaydet(); } czBar(); czYenile();
  } else if (d.cza === "sil") { titre(); czU(); CZ.l = CZ.l.filter(x => x.i !== CZ.sel); CZ.sel = null; czKaydet(); czBar(); czYenile(); }
  else if (d.cza === "hepsi") {
    titre(); if (!CZ.sil) { CZ.sil = 1; setTimeout(() => { if (CZ && CZ.sil) { CZ.sil = 0; czBar(); } }, 3000); }
    else { czU(); CZ.l = []; CZ.sel = null; CZ.sil = 0; czKaydet(); }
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
document.addEventListener("input", e => {
  if (e.target.id === "cznot" && CZ) { const s = CZ.l.find(x => x.i === CZ.sel); if (s) { if (CZ.nu !== s.i) { czU(); CZ.nu = s.i; } s.x = e.target.value.slice(0, 40); czYenile(); czKaydet(); } return; }
  if (e.target.id === "czq") $("#czl").innerHTML = czListe(e.target.value); });
// ---- ana ekranda yeni kullanıcı için hazır alarmlar (tek dokunuş: coin açılır, yüzde ve yön hazır gelir) ----
const SAB = [["BTC", 5, "d"], ["BTC", 5, "u"], ["ETH", 5, "d"], ["SOL", 10, "u"], ["BTC", 10, "d"]];
const sabH = () => `<section class="sab"><p>${CZT.sabB}</p><div>${SAB.map(([s, n, y]) => `<button data-sab="${s}|${n}|${y}">${E((y === "d" ? CZT.sabD : CZT.sabU).replace("{s}", s).replace("{n}", n))}</button>`).join("")}</div></section>`;
// ---- bilgisayarda fareyle yatay kaydırma: tekerlek + sürükleme (telefonda dokunmatik zaten kayıyor) ----
(function () {
  const KAP = ".cztep, .sab div"; let s = null, gez = false;
  document.addEventListener("wheel", e => {
    const k = e.target.closest && e.target.closest(KAP); if (!k || k.scrollWidth <= k.clientWidth) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d) return;
    k.scrollLeft += d; e.preventDefault();
  }, { passive: false });
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return; const k = e.target.closest && e.target.closest(KAP);
    if (k && k.scrollWidth > k.clientWidth) { s = { k, x: e.clientX, l: k.scrollLeft }; gez = false; }
  });
  document.addEventListener("pointermove", e => {
    if (!s) return; const d = e.clientX - s.x;
    if (Math.abs(d) > 5) { gez = true; s.k.classList.add("surukleniyor"); }
    if (gez) s.k.scrollLeft = s.l - d;
  });
  const bit = () => { if (s) s.k.classList.remove("surukleniyor"); s = null; };
  document.addEventListener("pointerup", bit); document.addEventListener("pointercancel", bit);
  document.addEventListener("click", e => { if (gez) { e.stopPropagation(); e.preventDefault(); gez = false; } }, true);
})();
