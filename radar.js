// Radar (korku/açgözlülük, fonlama, açık pozisyon, büyük BTC işlemleri), coin karşılaştırma, portföy geçmişi, analiz paylaşma.
// Veriler herkese açık API'lerden doğrudan telefonda çekilir; sunucuya bir şey gitmez.
const S3 = {
  tr: {
    radar: "Radar", kars: "Karşılaştır", rdb: "Piyasa nabzı", rdk: "Herkese açık verilerden, yatırım tavsiyesi değildir.",
    fng: "Korku ve açgözlülük", fl: ["Aşırı korku", "Korku", "Nötr", "Açgözlülük", "Aşırı açgözlülük"], dun: "Dün", hf: "Geçen hafta", ay: "Geçen ay",
    fngn: "0 aşırı korku, 100 aşırı açgözlülük demek. Uçlar genelde piyasanın bir yöne fazla yaslandığını gösterir.",
    fon: "Fonlama oranı", fond: "Vadeli işlemde pozitifse long açanlar short açanlara öder, negatifse tersi. Uç değerler kalabalık pozisyonu gösterir.",
    yuk: "En yüksek", dus: "En düşük", oi: "Açık pozisyon (24 saat)", oid: "Vadeli işlemlerde açık duran toplam pozisyonun değeri.",
    bal: "Büyük Bitcoin işlemleri", bald: "Onay bekleyen en büyük işlemler. Gönderenin borsa mı cüzdan mı olduğu bilinmez.", balb: "Şu an büyük işlem görünmüyor.",
    dk: "dk önce", yok: "Veri alınamadı. Bağlantıyı kontrol edip tekrar dene.", yenile: "Yenile", kaynak: "Kaynak",
    ks: "İki coini aynı yüzde ölçeğinde karşılaştır", kb: "Karşılaştırma Premium'a özel", kd: "İki coinin seçili süredeki yüzde değişimini tek grafikte gör, korelasyonu öğren.",
    sec: "Seç", ara: "Başka coin (ör. AVAX)", kor: "Korelasyon", kord: "1'e yakın: birlikte hareket eder. 0: ilgisiz. −1: ters yönde.", fark: "Fark",
    per: ["24 sa", "7 gün", "30 gün", "90 gün", "1 yıl"], gy: "Değer geçmişi", gyd: "Bugün elindeki miktarların geçmiş fiyatlarla değeri. Aldığın ve sattığın günler hesaba katılmaz.",
    gyb: "Binance'te olmayan coinler grafiğe girmez.", maliyet: "Alış maliyetin", degisim: "Değişim",
    pay: "Paylaş", payh: "Görsel hazırlanıyor…", payk: "Görsel hazır. Basılı tutup kaydedebilirsin.", ind: "İndir", kapat: "Kapat", paym: "Analizim", ayn: "Alarm kurmak için"
  },
  en: {
    radar: "Radar", kars: "Compare", rdb: "Market pulse", rdk: "From public data. Not investment advice.",
    fng: "Fear & Greed", fl: ["Extreme fear", "Fear", "Neutral", "Greed", "Extreme greed"], dun: "Yesterday", hf: "Last week", ay: "Last month",
    fngn: "0 is extreme fear, 100 is extreme greed. Extremes often mean the market is leaning one way too far.",
    fon: "Funding rate", fond: "In futures, when positive longs pay shorts; when negative, the other way round. Extremes show crowded positioning.",
    yuk: "Highest", dus: "Lowest", oi: "Open interest (24h)", oid: "Total value of positions currently open in futures.",
    bal: "Large Bitcoin transactions", bald: "Biggest transactions waiting for confirmation. Whether the sender is an exchange or a wallet is unknown.", balb: "No large transactions right now.",
    dk: "min ago", yok: "Couldn't load data. Check your connection and try again.", yenile: "Refresh", kaynak: "Source",
    ks: "Compare two coins on the same percentage scale", kb: "Comparison is a Premium feature", kd: "See two coins' percentage change over the chosen period on one chart, and how closely they move together.",
    sec: "Pick", ara: "Another coin (e.g. AVAX)", kor: "Correlation", kord: "Near 1: move together. 0: unrelated. −1: opposite.", fark: "Gap",
    per: ["24h", "7d", "30d", "90d", "1y"], gy: "Value history", gyd: "What the amounts you hold today would have been worth at past prices. Your buy and sell dates are not counted.",
    gyb: "Coins that aren't on Binance are left out.", maliyet: "Your cost", degisim: "Change",
    pay: "Share", payh: "Preparing the image…", payk: "Image ready. Press and hold to save it.", ind: "Download", kapat: "Close", paym: "My analysis", ayn: "Set an alert"
  }
};
const L3 = k => ((S3[DK] || S3[TR ? "tr" : "en"])[k]) ?? S3.en[k] ?? k;

// ---- ortak ----
const RD = { d: {}, t: {} };
async function rdAl(k, fn, ttl) {                       // önbellekli çekim; hata olursa eski veri kalır
  if (RD.d[k] && Date.now() - (RD.t[k] || 0) < ttl) return RD.d[k];
  if (RD.p && RD.p[k]) return RD.p[k];
  RD.p = RD.p || {};
  RD.p[k] = fn().then(v => { RD.d[k] = v; RD.t[k] = Date.now(); return v; }).catch(() => RD.d[k] || null).finally(() => { delete RD.p[k]; });
  return RD.p[k];
}
const jget = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
const FAPI = "https://fapi.binance.com";
const yenileEkran = () => { try { if (acik || !$("#liste")) return; if (sekme === 0 || alt === "portfolio") { if (typeof ciz === "function") ciz(); } else if (sekme === 4 && (alt === "radar" || alt === "kars")) koy(menuGovde()); } catch (e) {} };
const FNGR = ["#ea3943", "#ea8c00", "#c8b100", "#93d900", "#16c784"];
const fngSeviye = v => v < 25 ? 0 : v < 45 ? 1 : v < 56 ? 2 : v < 75 ? 3 : 4;

// ---- korku ve açgözlülük ----
const fngCek = () => rdAl("fng", async () => (await jget("https://api.alternative.me/fng/?limit=31")).data.map(x => ({ v: +x.value, t: +x.timestamp * 1e3 })), 36e5);
function fngCubuk(v) {
  return `<div class="fngc" role="img" aria-label="${v}/100"><i style="left:${Math.max(1, Math.min(99, v))}%"></i></div>`;
}
function fngKart() {
  const d = RD.d.fng; if (!d || !d.length) return "";
  const s = fngSeviye(d[0].v), g = i => d[i] ? `<span>${i === 1 ? L3("dun") : i === 7 ? L3("hf") : L3("ay")}<b style="color:${FNGR[fngSeviye(d[i].v)]}">${d[i].v}</b></span>` : "";
  return `<button class="fng" data-menu="radar" aria-label="${L3("fng")}"><div class="fngu"><em>${L3("fng")}</em><b style="color:${FNGR[s]}">${d[0].v}</b></div><strong style="color:${FNGR[s]}">${E(L3("fl")[s])}</strong>${fngCubuk(d[0].v)}</button>`;
}
function fngAyrinti() {
  const d = RD.d.fng; if (!d || !d.length) return "";
  const s = fngSeviye(d[0].v), g = (i, a) => d[i] ? `<span>${a}<b style="color:${FNGR[fngSeviye(d[i].v)]}">${d[i].v}</b></span>` : "";
  const pts = d.slice().reverse(), W = 320, H = 70, yy = v => H - 4 - v / 100 * (H - 8), xx = i => i / (pts.length - 1 || 1) * W;
  const yol = pts.map((p, i) => `${i ? "L" : "M"}${xx(i).toFixed(1)} ${yy(p.v).toFixed(1)}`).join("");
  return kart(L3("fng"), `<div class="fngu"><b class="fngb" style="color:${FNGR[s]}">${d[0].v}</b><strong style="color:${FNGR[s]}">${E(L3("fl")[s])}</strong></div>${fngCubuk(d[0].v)}
    <div class="fngg">${g(1, L3("dun"))}${g(7, L3("hf"))}${g(30, L3("ay"))}</div>
    <svg class="fngs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${yy(25)}H${W}M0 ${yy(75)}H${W}" stroke="#fff" opacity=".08"/><path d="${yol}" fill="none" stroke="${FNGR[s]}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
    <p class="ipucu">${L3("fngn")}</p>`);
}

// ---- fonlama oranı ve açık pozisyon ----
const fonCek = () => rdAl("fon", async () => {
  const [pi, tk] = await Promise.all([jget(FAPI + "/fapi/v1/premiumIndex"), jget(FAPI + "/fapi/v1/ticker/24hr")]);
  const hc = {}; tk.forEach(x => { hc[x.symbol] = +x.quoteVolume; });
  const l = pi.filter(x => /USDT$/.test(x.symbol) && hc[x.symbol] > 5e7 && x.lastFundingRate !== "").map(x => ({ s: x.symbol.slice(0, -4), r: +x.lastFundingRate * 100 }));
  l.sort((a, b) => b.r - a.r);
  return { yuk: l.slice(0, 5), dus: l.slice(-5).reverse(), btc: l.find(x => x.s === "BTC"), eth: l.find(x => x.s === "ETH") };
}, 3e5);
const oiCek = () => rdAl("oi", async () => {
  const o = async s => { const a = await jget(`${FAPI}/futures/data/openInterestHist?symbol=${s}USDT&period=1h&limit=25`); const f = +a[0].sumOpenInterestValue, l = +a[a.length - 1].sumOpenInterestValue; return { s, v: l, d: (l / f - 1) * 100 }; };
  return Promise.all([o("BTC"), o("ETH")]);
}, 6e5);
const fyz = (r, k = 3) => (r >= 0 ? "+" : "−") + say(Math.abs(r), { minimumFractionDigits: k, maximumFractionDigits: k }) + "%";
const sat = (s, r) => `<${F[s] ? 'button data-ac="s' + E(s) + '"' : "div"} class="rds"><b>${E(s)}</b><span class="${r >= 0 ? "art" : "dus"}">${fyz(r)}</span></${F[s] ? "button" : "div"}>`;
function fonKart() {
  const d = RD.d.fon; if (!d) return "";
  return kart(L3("fon"), `<p class="ipucu">${L3("fond")}</p><div class="rdi">${[d.btc, d.eth].filter(Boolean).map(x => sat(x.s, x.r)).join("")}</div>
    <div class="rdk"><div><p class="czbaslik">${L3("yuk")}</p>${d.yuk.map(x => sat(x.s, x.r)).join("")}</div><div><p class="czbaslik">${L3("dus")}</p>${d.dus.map(x => sat(x.s, x.r)).join("")}</div></div>`);
}
function oiKart() {
  const d = RD.d.oi; if (!d) return "";
  return kart(L3("oi"), `<p class="ipucu">${L3("oid")}</p><div class="rdi">${d.map(x => `<div class="rds"><b>${E(x.s)}</b><span>${E(fy(cev(x.v)).replace(/\.\d+/, ""))}</span><span class="${x.d >= 0 ? "art" : "dus"}">${fyz(x.d, 1)}</span></div>`).join("")}</div>`);
}

// ---- büyük Bitcoin işlemleri (onay bekleyenler) ----
const balCek = () => rdAl("bal", async () => {
  const j = await jget("https://blockchain.info/unconfirmed-transactions?format=json");
  const l = (j.txs || []).map(t => ({ h: t.hash, b: Math.max(0, ...(t.out || []).map(o => +o.value || 0)) / 1e8, t: (t.time || 0) * 1e3 })).filter(x => x.b >= 100);
  l.sort((a, b) => b.b - a.b); return l.slice(0, 5);
}, 12e4);
function balKart() {
  const d = RD.d.bal; if (!d) return "";
  const p = (F.BTC || {}).p || 0;
  return kart(L3("bal"), `<p class="ipucu">${L3("bald")}</p>` + (d.length ? d.map(x => `<button class="rds" data-rdtx="${E(x.h)}"><b>${say(Math.round(x.b))} BTC</b><span>${p ? E(fy(cev(x.b * p)).replace(/[.,]\d+(?=\D*$)/, "")) : ""}</span><u>${Math.max(1, Math.round((Date.now() - x.t) / 6e4))} ${L3("dk")}</u></button>`).join("") : `<p class="ipucu">${L3("balb")}</p>`));
}
EKRAN.radar = () => {
  rdYukle();
  const v = RD.d; if (!v.fng && !v.fon && !v.oi && !v.bal) return RD.bitti ? `<div class="bos"><strong>${L3("yok")}</strong><button class="ana" data-rdyen>${L3("yenile")}</button></div>` : `<div class="isk"></div><div class="isk"></div><div class="isk"></div>`;
  return fngAyrinti() + fonKart() + oiKart() + balKart() + `<p class="ipucu rdalt">${L3("rdk")} · ${L3("kaynak")}: alternative.me, Binance, blockchain.info</p><div class="son"></div>`;
};
let rdYukleniyor = false;
async function rdYukle(zorla) {
  if (zorla) { RD.t = {}; RD.son = 0; }
  if (rdYukleniyor || (RD.son && Date.now() - RD.son < 6e4)) return; rdYukleniyor = true;
  await Promise.all([fngCek(), fonCek(), oiCek(), balCek()]); rdYukleniyor = false; RD.bitti = true; RD.son = Date.now(); yenileEkran();
}

// ---- ana ekran kartı ----
setTimeout(async () => { await fngCek(); yenileEkran(); }, 2500);   // ilk açılışı yavaşlatmasın: ilk çizimden sonra

// ---- çizgi grafik (karşılaştırma ve portföy) ----
const LC = {};
function lcSvg(id, ser, zaman, bic, ek) {            // ser: [{c, v:[...], ad}]
  const W = 340, H = 190, sa = 6, sg = 8, ust = 8, alt = 22, n = zaman.length; if (n < 2) return "";
  let lo = Infinity, hi = -Infinity; ser.forEach(s => s.v.forEach(x => { if (x < lo) lo = x; if (x > hi) hi = x; })); if (ek != null) { lo = Math.min(lo, ek); hi = Math.max(hi, ek); }
  if (hi - lo < 1e-12) { hi += 1; lo -= 1; } const k = (hi - lo) * .08; lo -= k; hi += k;
  const X = i => sa + i / (n - 1) * (W - sa - 54), Y = v => ust + (1 - (v - lo) / (hi - lo)) * (H - ust - alt);
  let o = ""; for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, y = Y(v); o += `<path d="M${sa} ${y.toFixed(1)}H${W - 52}" stroke="#fff" opacity=".07"/><text x="${W - 4}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="#a3a9dc">${E(bic(v))}</text>`; }
  const td = new Date(zaman[0]), uz = zaman[n - 1] - zaman[0] > 2 * 864e5;
  for (let i = 0; i < 4; i++) { const ix = Math.round(i * (n - 1) / 3.2), d = new Date(zaman[ix]); o += `<text x="${X(ix).toFixed(1)}" y="${H - 6}" font-size="10" font-weight="600" fill="#8b90c0" text-anchor="${i ? "middle" : "start"}">${E(uz ? d.toLocaleDateString(YER, { day: "2-digit", month: "short" }) : d.toLocaleTimeString(YER, { hour: "2-digit", minute: "2-digit" }))}</text>`; }
  if (ek != null) o += `<path d="M${sa} ${Y(ek).toFixed(1)}H${W - 52}" stroke="#ffe11f" stroke-dasharray="4 4" opacity=".7"/>`;
  ser.forEach(s => { const p = s.v.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(x).toFixed(1)}`).join(""); if (s.dolgu) o += `<path d="${p}V${H - alt}H${sa}Z" fill="${s.c}" opacity=".13"/>`; o += `<path d="${p}" fill="none" stroke="${s.c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`; });
  LC[id] = { ser, zaman, bic, X, Y, n };
  return `<svg class="lc" data-lc="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(ser.map(s => s.ad).join(" / "))}">${o}<path class="lcx" d="" stroke="#fff" opacity=".5" stroke-dasharray="3 3"/></svg><div class="lco" id="${id}o"></div>`;
}
document.addEventListener("pointermove", e => lcOku(e)); document.addEventListener("pointerdown", e => lcOku(e));
function lcOku(e) {
  const s = e.target.closest && e.target.closest("svg.lc"); if (!s) return; const c = LC[s.dataset.lc]; if (!c) return;
  const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340; let i = Math.round((x - 6) / (340 - 6 - 54) * (c.n - 1)); i = Math.max(0, Math.min(c.n - 1, i));
  s.querySelector(".lcx").setAttribute("d", `M${c.X(i).toFixed(1)} 0V190`);
  const d = new Date(c.zaman[i]);
  $("#" + s.dataset.lc + "o").innerHTML = `<b>${E(d.toLocaleString(YER, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }))}</b>` + c.ser.map(z => `<span style="color:${z.c}">${E(z.ad)} ${E(c.bic(z.v[i]))}</span>`).join("");
}

// ---- mum verisi ----
const PER = [["1h", 24], ["1h", 168], ["4h", 180], ["1d", 90], ["1d", 365]];
async function kmum(s, p) { const [ar, n] = PER[p]; const a = await al(`/api/v3/klines?symbol=${s}USDT&interval=${ar}&limit=${n}`); return a.map(k => [k[0], +k[4]]); }

// ---- coin karşılaştırma ----
const KS = { a: "BTC", b: "ETH", slot: "b", p: 2, veri: null, yuk: false, q: "", hata: false };
const KADAY = () => [...new Set([...COIN.filter(c => c.src === "b").map(c => c.s), "BTC", "ETH", "SOL", "BNB", "XRP", "DOGE", "ADA", "AVAX", "LINK", "TON", "SUI", "PEPE"])].slice(0, 20);
const pearson = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let s = 0, x = 0, y = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); x += (a[i] - ma) ** 2; y += (b[i] - mb) ** 2; } return x && y ? s / Math.sqrt(x * y) : 0; };
async function ksYukle() {
  const an = KS.a + KS.b + KS.p; if (KS.yuk === an || KS.hatan === an || (KS.veri && KS.veri.an === an)) return; KS.yuk = an; KS.hata = false;
  try {
    const [x, y] = await Promise.all([kmum(KS.a, KS.p), kmum(KS.b, KS.p)]), m = new Map(y); const z = x.filter(k => m.has(k[0])).map(k => [k[0], k[1], m.get(k[0])]);
    if (z.length < 5) throw 0; if (KS.a + KS.b + KS.p !== an) return;
    KS.veri = { an, t: z.map(k => k[0]), a: z.map(k => (k[1] / z[0][1] - 1) * 100), b: z.map(k => (k[2] / z[0][2] - 1) * 100),
      r: pearson(z.slice(1).map((k, i) => Math.log(k[1] / z[i][1])), z.slice(1).map((k, i) => Math.log(k[2] / z[i][2]))) };
  } catch (e) { KS.hata = true; KS.veri = null; KS.hatan = an; }
  KS.yuk = false; yenileEkran();
}
const pyz = v => (v >= 0 ? "+" : "−") + say(Math.abs(v), { maximumFractionDigits: 1 }) + "%";
EKRAN.kars = () => {
  if (!PRO) return kart("", `<div class="czkilit"><b>${CKIL}${L3("kb")}</b><p>${L3("kd")}</p><button class="ana" data-menu="premium">${Y.gec}</button></div>`);
  ksYukle(); const v = KS.veri && KS.veri.an === KS.a + KS.b + KS.p ? KS.veri : null;
  const slot = k => `<button class="ksl${KS.slot === k ? " ak" : ""}" data-ksl="${k}" style="--c:${k === "a" ? "#39d0ff" : "#ff3df2"}" aria-pressed="${KS.slot === k}"><i></i>${E(KS[k])}${v ? `<span class="${v[k][v[k].length - 1] >= 0 ? "art" : "dus"}">${pyz(v[k][v[k].length - 1])}</span>` : ""}</button>`;
  const gov = v ? lcSvg("lck", [{ c: "#39d0ff", v: v.a, ad: KS.a }, { c: "#ff3df2", v: v.b, ad: KS.b }], v.t, pyz, 0) + `<div class="ksb"><span>${L3("fark")}<b>${pyz(v.a[v.a.length - 1] - v.b[v.b.length - 1])}</b></span><span>${L3("kor")}<b>${say(v.r, { maximumFractionDigits: 2 })}</b></span></div><p class="ipucu">${L3("kord")}</p>`
    : KS.hata ? `<div class="bos"><strong>${L3("yok")}</strong></div>` : `<div class="isk"></div>`;
  return kart(L3("ks"), `<div class="ksy">${slot("a")}<em>vs</em>${slot("b")}</div><div class="hizli ksc">${KADAY().map(s => `<button data-ksc="${E(s)}" ${basili(KS[KS.slot] === s)}>${E(s)}</button>`).join("")}</div>
    <label class="gir kucuk"><input id="ksq" autocomplete="off" autocapitalize="characters" enterkeyhint="done" placeholder="${E(L3("ara"))}" aria-label="${E(L3("ara"))}" value="${E(KS.q)}"></label>
    <div class="hizli ksp">${L3("per").map((a, i) => `<button data-ksp="${i}" ${basili(KS.p === i)}>${E(a)}</button>`).join("")}</div>${gov}`);
};

// ---- portföy değer geçmişi ----
const PF = { p: 2, veri: null, yuk: false };
async function pfYukle() {
  const f = COIN.filter(c => c.src === "b" && (B.f || {})[c.id]); if (!f.length) return;
  const an = f.map(c => c.id + ":" + B.f[c.id][0]).join() + PF.p; if (PF.yuk === an || (PF.veri && PF.veri.an === an)) return; PF.yuk = an;
  try {
    const r = await Promise.all(f.map(c => kmum(c.s, PF.p).then(k => ({ c, k }))));
    const ts = r[0].k.map(k => k[0]).filter(t => r.every(x => x.k.some(k => k[0] === t)));
    if (ts.length < 5) throw 0;
    const v = ts.map(t => r.reduce((s, x) => s + B.f[x.c.id][0] * x.k.find(k => k[0] === t)[1], 0)), alis = r.every(x => B.f[x.c.id][1]) ? r.reduce((s, x) => s + B.f[x.c.id][0] * B.f[x.c.id][1], 0) : null;
    PF.veri = { an, t: ts, v, alis, n: f.length, tum: COIN.filter(c => (B.f || {})[c.id]).length };
  } catch (e) { PF.veri = { an, hata: 1 }; }
  PF.yuk = false; yenileEkran();
}
function pfKart() {
  if (!COIN.some(c => c.src === "b" && (B.f || {})[c.id])) return "";
  pfYukle(); const d = PF.veri;
  const sek = `<div class="hizli ksp">${L3("per").map((a, i) => `<button data-pfp="${i}" ${basili(PF.p === i)}>${E(a)}</button>`).join("")}</div>`;
  if (!d || d.hata) return kart(L3("gy"), sek + (d ? `<div class="bos"><strong>${L3("yok")}</strong></div>` : `<div class="isk"></div>`));
  const son = d.v[d.v.length - 1], ilk = d.v[0], ch = (son / ilk - 1) * 100;
  return kart(L3("gy"), sek + `<div class="pfg"><b>${E(fy(cev(son)))}</b><span class="${ch >= 0 ? "art" : "dus"}">${pyz(ch)}</span></div>` +
    lcSvg("lcp", [{ c: ch >= 0 ? "#1dff9b" : "#ff4570", v: d.v, ad: L3("gy"), dolgu: 1 }], d.t, v => fy(cev(v)).replace(/[.,]\d+(?=\D*$)/, ""), d.alis) +
    `<p class="ipucu">${L3("gyd")}${d.tum > d.n ? " " + L3("gyb") : ""}${d.alis ? ` <span style="color:#ffe11f">- - -</span> ${L3("maliyet")}` : ""}</p><button class="ikinci" data-pay="pf">${L3("pay")}</button>`);
}

// ---- tıklamalar ----
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("button"); if (!b) return; const d = b.dataset;
  if ("rdyen" in d) { RD.bitti = false; rdYukle(1); return yenileEkran(); }
  if (d.rdtx) { const u = "https://mempool.space/tx/" + d.rdtx; return tg ? tg.openLink(u) : open(u, "_blank", "noopener"); }
  if (d.ksl) { KS.slot = d.ksl; return yenileEkran(); }
  if (d.ksc) { if (KS.slot === "a" ? d.ksc !== KS.b : d.ksc !== KS.a) KS[KS.slot] = d.ksc; titre(); return yenileEkran(); }
  if (d.ksp) { KS.p = +d.ksp; return yenileEkran(); }
  if (d.pfp) { PF.p = +d.pfp; return yenileEkran(); }
  if (d.pay) return paylas(d.pay);
});
document.addEventListener("keydown", e => {
  if (e.target.id !== "ksq" || e.key !== "Enter") return; const s = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!s) return;
  KS.q = ""; if (KS.slot === "a" ? s !== KS.b : s !== KS.a) KS[KS.slot] = s; e.target.blur(); yenileEkran();
});

// ---- analiz görseli: grafik + çizimler + marka, tek PNG ----
function cssSvg() { let o = ""; try { for (const sh of document.styleSheets) for (const r of sh.cssRules) if (r.selectorText && /#svg/.test(r.selectorText)) o += r.cssText; } catch (e) {} return o; }
function imgYukle(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
async function gorselYap(tur) {
  const W = 1080, PAD = 48, cv = document.createElement("canvas"), c = cv.getContext("2d"), FN = "system-ui,-apple-system,Segoe UI,Roboto,sans-serif";
  let govde, baslik, alt, renk;
  if (tur === "pf") {
    const d = PF.veri; if (!d || d.hata) return null; const son = d.v[d.v.length - 1], ch = (son / d.v[0] - 1) * 100;
    const x = document.querySelector("svg.lc[data-lc=lcp]"); if (!x) return null;
    govde = x.cloneNode(true); govde.querySelector(".lcx").remove(); govde.setAttribute("width", 340); govde.setAttribute("height", 190);
    baslik = fy(cev(son)); alt = `${L3("gy")} · ${L3("per")[PF.p]}`; renk = ch >= 0 ? "#1dff9b" : "#ff4570"; var yuzde = pyz(ch);
  } else {
    const x = $("#svg"); if (!x || !g || !g.hi) return null; const w = x.clientWidth, h = x.clientHeight;
    govde = x.cloneNode(true); govde.setAttribute("width", w); govde.setAttribute("height", h); govde.setAttribute("viewBox", `0 0 ${w} ${h}`); govde.setAttribute("id", "svg");
    const f = fiyat(acik) || {}, y = yz(f); baslik = `${acik.s} ${fy(cev(f.p))}`; alt = `${ETK[g.ara]} · ${new Date().toLocaleDateString(YER, { day: "2-digit", month: "short", year: "numeric" })}`;
    renk = y == null || y >= 0 ? "#1dff9b" : "#ff4570"; var yuzde = y == null ? "" : pyz(y);
  }
  govde.setAttribute("xmlns", "http://www.w3.org/2000/svg"); govde.setAttribute("font-family", FN);
  govde.insertAdjacentHTML("afterbegin", `<style>${cssSvg()}</style>`);
  const vb = govde.viewBox.baseVal, oran = vb.height / vb.width, gw = W - PAD * 2, gh = Math.round(gw * oran), HT = 230, FT = 120, H = HT + gh + FT + PAD;
  cv.width = W; cv.height = H;
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#10113a"); bg.addColorStop(1, "#070716"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic"; c.fillStyle = "#a3a9dc"; c.font = `600 34px ${FN}`; c.fillText(alt, PAD, 88);
  c.fillStyle = "#fff"; c.font = `800 72px ${FN}`; c.fillText(baslik, PAD, 172);
  if (yuzde) { c.font = `800 44px ${FN}`; c.fillStyle = renk; const tw = (c.font, c.measureText(yuzde).width); c.fillText(yuzde, W - PAD - tw, 172); }
  const img = await imgYukle("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(govde)));
  c.fillStyle = "#0b0c26"; c.beginPath(); c.roundRect ? c.roundRect(PAD - 8, HT - 12, gw + 16, gh + 24, 24) : c.rect(PAD - 8, HT - 12, gw + 16, gh + 24); c.fill();
  c.drawImage(img, PAD, HT, gw, gh);
  const fy0 = HT + gh + 70; c.fillStyle = "#fff"; c.font = `800 38px ${FN}`; c.fillText("🔔 @" + BOT, PAD, fy0);
  c.fillStyle = "#a3a9dc"; c.font = `600 28px ${FN}`; c.fillText(L3("ayn") + " · t.me/" + BOT, PAD, fy0 + 44);
  return await new Promise(ok => cv.toBlob(ok, "image/png"));
}
async function paylas(tur) {
  bildir(L3("payh"));
  let blob = null; try { if (tur !== "pf" && typeof CZ !== "undefined" && CZ && CZ.sel) { const s = CZ.sel; CZ.sel = null; czYenile(); blob = await gorselYap(tur); CZ.sel = s; czYenile(); } else blob = await gorselYap(tur); } catch (e) { blob = null; }
  if (!blob) return bildir(L3("yok"));
  const ad = (tur === "pf" ? "portfoy" : acik.s) + ".png", dosya = new File([blob], ad, { type: "image/png" }), url = K ? link() : `https://t.me/${BOT}`, tx = `${L3("paym")} · ${tur === "pf" ? "" : acik.s} ${url}`;
  try { if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: tx }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const u = URL.createObjectURL(blob); kapat();
  document.body.insertAdjacentHTML("beforeend", `<div class="perde" data-kapat></div><section class="cekme payk" role="dialog" aria-label="${L3("pay")}"><button class="tutamac" data-kapat aria-label="${L3("kapat")}"></button><img src="${u}" alt="${E(ad)}"><p class="ipucu">${L3("payk")}</p><a class="ikinci" href="${u}" download="${E(ad)}">${L3("ind")}</a><button class="ikinci" data-kapat>${L3("kapat")}</button></section>`);
  if (tg) tg.BackButton.show();
}

// ---- ana menüde sağa/sola kaydırarak sekme değiştirme (sağa kaydır: önceki, sola kaydır: sonraki) ----
(() => {
  let x0 = 0, y0 = 0, t0 = 0, ok = false;
  const yatayKayar = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if ((s.overflowX === "auto" || s.overflowX === "scroll") && n.scrollWidth > n.clientWidth + 2) return true; } return false; };
  const engel = el => !el.closest || el.closest("input,textarea,select,svg.lc,#grafik,#czbar,.cekme,.perde,.hizli,[contenteditable]") || yatayKayar(el);
  document.addEventListener("touchstart", e => {
    ok = e.touches.length === 1 && !acik && !document.querySelector(".cekme") && sekme < 5 && !engel(e.target);
    if (ok) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (!ok) return; ok = false; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Date.now() - t0 > 700 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6) return;
    const sag = dx > 0;                                                   // parmak sağa gitti: önceki sekme
    if (sekme === 4) { const g = $("[data-geri]"); if (sag && g) g.click(); return; }           // alt ekranda sağa kaydırma: geri
    const hedef = sekme + (sag ? -1 : 1); if (hedef < 0 || hedef > 3) return;
    const b = document.querySelector(`#alt [data-sekme="${hedef}"]`); if (!b) return;
    b.click(); titre("sec");
    try { if (!matchMedia("(prefers-reduced-motion:reduce)").matches) app.animate([{ transform: `translateX(${sag ? -26 : 26}px)`, opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 210, easing: "ease-out" }); } catch (e) {}
  }, { passive: true });
})();
