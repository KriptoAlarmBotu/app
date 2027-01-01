"use strict";
// Çevirici, yıldızla takip, kendi yüzdeni yazma ve düzenli piyasa raporu ayarı
const A = TR ? { cevir: "Çevirici", para: "Para birimi", tum: "Bütün coin'ler", tutar: "Tutar", kaynak: "Çevrilecek", hedef: "Karşılığı", degis: "Yer değiştir", eski: t => `Bilgilerin ${t} itibarıyla. En yenisi için uygulamayı bot sohbetindeki mavi Uygulama düğmesinden aç.`, ilk: "Coin'lerin ve alarmların burada görünsün diye uygulamayı bir kez bot sohbetindeki mavi Uygulama düğmesinden aç.", ara: "Coin ya da para ara", arap: "Ara: BTC, Solana, TL…", kur: s => `${s} için alarm kur`, bekle: "Fiyatlar geliyor…",
  yil: s => `${s} listeme ekle`, liste: n => n === 1 ? "Seçtiğim coin'i listeme ekle" : `${n} coin'i listeme ekle`, dolu: n => `Planında en çok ${n} coin takip edebilirsin.`, cok: "Önce seçtiklerini ekle, sonra devam et.", zaten: s => `${s} zaten listende. Çıkarmak için coin'i aç.`,
  kendi: "Kendi yüzdeni yaz", art: "Yükselince", az: "Düşünce", yuzde: "Yüzde", rap: "Raporlar", oz: "Günlük özet", pr: "Piyasa raporu", pra: "BTC ve ETH'nin durumu, kaç coin'in yükseldiği ve günün en çok yükselip düşenleri sohbetine gelir. Gece 00.00-08.00 arası gelmez.",
  s: { "": "Kapalı", 24: "Her gün 09.00", 168: "Pazartesi 09.00", 12: "12 saatte bir", 8: "8 saatte bir", 4: "4 saatte bir", 1: "Her saat" }, sf: "Günlük ve haftalık rapor ücretsiz. ⭐ işaretliler Premium üyelere özel.", tab: ["Piyasa raporu", "günlük", "saatlik"] }
  : { cevir: "Converter", para: "Currencies", tum: "All coins", tutar: "Amount", kaynak: "Convert", hedef: "To", degis: "Swap", eski: t => `Your data is from ${t}. For the latest, open the app with the blue App button in the bot chat.`, ilk: "To see your coins and alerts here, open the app once with the blue App button in the bot chat.", ara: "Search a coin or currency", arap: "Search: BTC, Solana, USD…", kur: s => `Set an alert for ${s}`, bekle: "Loading prices…",
  yil: s => `Add ${s} to my list`, liste: n => n === 1 ? "Add this coin to my list" : `Add ${n} coins to my list`, dolu: n => `Your plan covers up to ${n} coins.`, cok: "Add the ones you picked first, then go on.", zaten: s => `${s} is already on your list. Open the coin to remove it.`,
  kendi: "Type your own percent", art: "Goes up", az: "Goes down", yuzde: "Percent", rap: "Reports", oz: "Daily summary", pr: "Market report", pra: "How BTC and ETH are doing, how many coins are up, and the day's biggest gainers and losers, sent to your chat. None between 00:00 and 08:00 Turkey time.",
  s: { "": "Off", 24: "Daily at 09:00", 168: "Mondays at 09:00", 12: "Every 12 hours", 8: "Every 8 hours", 4: "Every 4 hours", 1: "Every hour" }, sf: "Daily and weekly reports are free. The ones marked ⭐ are for Premium members.", tab: ["Market report", "daily", "hourly"] };
if (CEV) kat(A, CEV.A);
if (WEB) Z.klavye = TR ? "Bunun için botu Telegram'da aç: @" + BOT : "Open the bot on Telegram to do this: @" + BOT;
Y.m.cevir = A.cevir; Y.m.summary = A.rap; Z.prt.push(A.tab[0]);

// ---- profilden açılış ----
const acNot = () => !tg || q.get("d") ? "" : `<p class="acnot">${SON ? A.eski(new Date(SON.t).toLocaleString(YER, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) : A.ilk}</p>`;
function basla() {               // t.me/bot?startapp=BTC doğrudan o coini açar
  const s = String((tg && tg.initDataUnsafe || {}).start_param || "").toUpperCase();
  if (/^[A-Z0-9]{2,15}$/.test(s) && s !== "APP") ac(COIN.find(c => c.src === "b" && c.s === s) || { s, src: "b" });
}

// ---- hızlı açılış: son fiyatlar telefonda saklanır, yenisi gelene kadar soluk görünür ----
const ESKI = (() => { try { const e = JSON.parse(localStorage.getItem("fiyat")); return e && e.l && Date.now() - e.t < 216e5 ? e : null; } catch (e) { return null; } })();
let eur = 0, cvSaat = 0, liTaze = false, taze = false, sakSaat = 0;
if (ESKI) { kur = ESKI.k; eur = ESKI.e; liste = ESKI.l.map(([s, p, o, h, l, v]) => (F[s] = { p, o, h, l, v }, s)); document.body.classList.add("eski"); }
async function ilkAl(ad) {       // sayfanın başında yola çıkan ilk fiyat isteği (sablon.html)
  const p = window.ILK; window.ILK = null; if (!p || !ad.every(s => ILKS.includes(s))) return null;
  try { const r = await p; return r.ok ? await r.json() : null; } catch (e) { return null; }
}
function tazelendi() { taze = true; document.body.classList.remove("eski"); sakla(); }
function sakla() {
  if (!taze || Date.now() - sakSaat < 2e4 && !(liTaze && !sakla.tam)) return;
  sakSaat = Date.now(); sakla.tam = liTaze;
  const b = [...new Set([...POP, ...COIN.filter(c => c.src === "b" && !YOK.has(c.s)).map(c => c.s)])], l = [...new Set([...b, ...[...(liste || [])].sort((x, y) => F[y].v - F[x].v).slice(0, 150)])].filter(s => F[s]);
  try { localStorage.setItem("semb", b.join(",")); localStorage.setItem("fiyat", JSON.stringify({ t: Date.now(), k: kur, e: eur, l: l.map(s => [s, F[s].p, F[s].o, F[s].h, F[s].l, F[s].v]), b: btc })); } catch (e) {}
}

// ---- çevirici ----
const CV = { a: "1", x: "sBTC", y: TR ? "TRY" : "USD" };
const cvDolar = k => k === "USD" ? 1 : k === "TRY" ? (kur ? 1 / kur : 0) : k === "EUR" ? eur : (cvFiyat(k) || {}).p || 0;
const cvCoin = k => COIN.find(c => "i" + c.id === k), cvFiyat = k => k[0] === "i" ? cvCoin(k) && fiyat(cvCoin(k)) : F[k.slice(1)];
const cvPara = k => ["USD", "TRY", "EUR"].includes(k), cvAd = k => cvPara(k) ? { USD: "$", TRY: "₺", EUR: "€" }[k] : k[0] === "i" ? cvCoin(k).s : k.slice(1);
// Seçim penceresi: üstte arama kutusu, altında para birimleri, listendekiler ve bütün coin'ler
const ADI = { BTC: "BITCOIN", ETH: "ETHEREUM", SOL: "SOLANA", XRP: "RIPPLE", DOGE: "DOGECOIN", SHIB: "SHIBA INU", ADA: "CARDANO", AVAX: "AVALANCHE", TRX: "TRON", DOT: "POLKADOT", LINK: "CHAINLINK", LTC: "LITECOIN", BNB: "BINANCE COIN", TON: "TONCOIN", XLM: "STELLAR", ATOM: "COSMOS", UNI: "UNISWAP", ARB: "ARBITRUM", OP: "OPTIMISM", HBAR: "HEDERA", FIL: "FILECOIN", BCH: "BITCOIN CASH", ETC: "ETHEREUM CLASSIC", HYPE: "HYPERLIQUID", ALGO: "ALGORAND", SAND: "SANDBOX", MANA: "DECENTRALAND", GRT: "THE GRAPH", INJ: "INJECTIVE", APT: "APTOS", TRY: "TL TURK LIRASI LIRA", USD: "DOLAR DOLLAR", EUR: "EURO AVRO" };
const adUyar = (s, a) => s.includes(a) || (ADI[s] || "").split(" ").some(x => x.startsWith(a)) || (ADI[s] || "").startsWith(a);
const BUY = `<svg class="buy" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3L20.5 20.5"/></svg>`;
// Gerçek para birimleri: ABD, Türkiye ve Avrupa Birliği bayrağı (internetten indirilmez, kodun içinde durur)
const BAYRAK = {
  USD: `<svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect y="0.00" width="48" height="3.74" fill="#b22234"/><rect y="3.69" width="48" height="3.74" fill="#fff"/><rect y="7.38" width="48" height="3.74" fill="#b22234"/><rect y="11.08" width="48" height="3.74" fill="#fff"/><rect y="14.77" width="48" height="3.74" fill="#b22234"/><rect y="18.46" width="48" height="3.74" fill="#fff"/><rect y="22.15" width="48" height="3.74" fill="#b22234"/><rect y="25.85" width="48" height="3.74" fill="#fff"/><rect y="29.54" width="48" height="3.74" fill="#b22234"/><rect y="33.23" width="48" height="3.74" fill="#fff"/><rect y="36.92" width="48" height="3.74" fill="#b22234"/><rect y="40.62" width="48" height="3.74" fill="#fff"/><rect y="44.31" width="48" height="3.74" fill="#b22234"/><rect width="23" height="26" fill="#3c3b6e"/><circle cx="4.0" cy="4.0" r="1.15" fill="#fff"/><circle cx="9.2" cy="4.0" r="1.15" fill="#fff"/><circle cx="14.4" cy="4.0" r="1.15" fill="#fff"/><circle cx="19.6" cy="4.0" r="1.15" fill="#fff"/><circle cx="4.0" cy="9.2" r="1.15" fill="#fff"/><circle cx="9.2" cy="9.2" r="1.15" fill="#fff"/><circle cx="14.4" cy="9.2" r="1.15" fill="#fff"/><circle cx="19.6" cy="9.2" r="1.15" fill="#fff"/><circle cx="4.0" cy="14.4" r="1.15" fill="#fff"/><circle cx="9.2" cy="14.4" r="1.15" fill="#fff"/><circle cx="14.4" cy="14.4" r="1.15" fill="#fff"/><circle cx="19.6" cy="14.4" r="1.15" fill="#fff"/><circle cx="4.0" cy="19.6" r="1.15" fill="#fff"/><circle cx="9.2" cy="19.6" r="1.15" fill="#fff"/><circle cx="14.4" cy="19.6" r="1.15" fill="#fff"/><circle cx="19.6" cy="19.6" r="1.15" fill="#fff"/></svg>`,
  TRY: `<svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="48" height="48" fill="#e30a17"/><circle cx="19" cy="24" r="10.5" fill="#fff"/><circle cx="22.2" cy="24" r="8.4" fill="#e30a17"/><polygon points="26.9,24.0 30.0,22.9 30.1,19.6 32.1,22.2 35.2,21.3 33.4,24.0 35.2,26.7 32.1,25.8 30.1,28.4 30.0,25.1" fill="#fff"/></svg>`,
  EUR: `<svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="48" height="48" fill="#039"/><polygon points="37.0,21.4 37.6,23.2 39.5,23.2 38.0,24.3 38.5,26.1 37.0,25.1 35.5,26.1 36.0,24.3 34.5,23.2 36.4,23.2" fill="#fc0"/><polygon points="35.3,27.9 35.9,29.7 37.7,29.7 36.3,30.8 36.8,32.6 35.3,31.6 33.7,32.6 34.3,30.8 32.8,29.7 34.6,29.7" fill="#fc0"/><polygon points="30.5,32.7 31.1,34.4 33.0,34.5 31.5,35.6 32.0,37.4 30.5,36.3 29.0,37.4 29.5,35.6 28.0,34.5 29.9,34.4" fill="#fc0"/><polygon points="24.0,34.4 24.6,36.2 26.5,36.2 25.0,37.3 25.5,39.1 24.0,38.0 22.5,39.1 23.0,37.3 21.5,36.2 23.4,36.2" fill="#fc0"/><polygon points="17.5,32.7 18.1,34.4 20.0,34.5 18.5,35.6 19.0,37.4 17.5,36.3 16.0,37.4 16.5,35.6 15.0,34.5 16.9,34.4" fill="#fc0"/><polygon points="12.7,27.9 13.4,29.7 15.2,29.7 13.7,30.8 14.3,32.6 12.7,31.6 11.2,32.6 11.7,30.8 10.3,29.7 12.1,29.7" fill="#fc0"/><polygon points="11.0,21.4 11.6,23.2 13.5,23.2 12.0,24.3 12.5,26.1 11.0,25.1 9.5,26.1 10.0,24.3 8.5,23.2 10.4,23.2" fill="#fc0"/><polygon points="12.7,14.9 13.4,16.7 15.2,16.7 13.7,17.8 14.3,19.6 12.7,18.6 11.2,19.6 11.7,17.8 10.3,16.7 12.1,16.7" fill="#fc0"/><polygon points="17.5,10.1 18.1,11.9 20.0,11.9 18.5,13.1 19.0,14.8 17.5,13.8 16.0,14.8 16.5,13.1 15.0,11.9 16.9,11.9" fill="#fc0"/><polygon points="24.0,8.4 24.6,10.2 26.5,10.2 25.0,11.3 25.5,13.1 24.0,12.1 22.5,13.1 23.0,11.3 21.5,10.2 23.4,10.2" fill="#fc0"/><polygon points="30.5,10.1 31.1,11.9 33.0,11.9 31.5,13.1 32.0,14.8 30.5,13.8 29.0,14.8 29.5,13.1 28.0,11.9 29.9,11.9" fill="#fc0"/><polygon points="35.3,14.9 35.9,16.7 37.7,16.7 36.3,17.8 36.8,19.6 35.3,18.5 33.7,19.6 34.3,17.8 32.8,16.7 34.6,16.7" fill="#fc0"/></svg>`
};
const cvLogo = k => cvPara(k) ? `<i class="logo prb" aria-hidden="true">${BAYRAK[k]}</i>` : logo(cvAd(k), k);
const cvIsim = k => cvPara(k) ? k === "TRY" && TR ? "TL" : k : cvAd(k);
const cvDugme = u => `<button class="cvb" data-cvac="${u}" aria-label="${A[u === "x" ? "kaynak" : "hedef"]}: ${E(cvIsim(CV[u]))}. ${A.ara}">${cvLogo(CV[u])}<b>${E(cvIsim(CV[u]))}</b>${BUY}</button>`;
let cvUc = "x";
function cvSonuc(q) {
  const a = q.toUpperCase().replace(/[İI]/g, "I").replace(/[^A-Z0-9₺$€ ]/g, "").trim();
  const satir = k => { const p = cvPara(k) ? null : (cvFiyat(k) || {}).p; return `<button class="cvr" data-cvsec="${E(k)}"${k === CV[cvUc] ? ' aria-current="true"' : ""}>${cvLogo(k)}<b>${E(cvIsim(k))}</b><small>${p ? fy(p, "USD") : cvPara(k) ? cvAd(k) : ""}</small></button>`; };
  const uy = k => !a || adUyar(cvPara(k) ? k : cvAd(k).toUpperCase(), a) || cvAd(k) === a;
  const bol = (ad, l) => l.length ? `<p>${ad}</p>${l.map(satir).join("")}` : "";
  const hepsi = (liste ? [...liste].sort((x, y) => F[y].v - F[x].v) : POP).filter(s => !takipte(s)).map(s => "s" + s).filter(uy);
  if (a) hepsi.sort((x, y) => { const s = z => { const c = z.slice(1); return c === a ? 0 : (ADI[c] || "").startsWith(a) ? 1 : c.startsWith(a) ? 2 : 3; }; return s(x) - s(y); });
  return bol(A.para, ["TRY", "USD", ...(eur ? ["EUR"] : [])].filter(uy)) + bol(T.coin, COIN.map(c => "i" + c.id).filter(uy)) + bol(A.tum, hepsi.slice(0, 60)) || `<div class="bos">${Y.yok}</div>`;
}
function cvPencere(u) {
  kapat(); titre(); cvUc = u;
  document.body.insertAdjacentHTML("beforeend", `<div class="perde" data-kapat></div><section class="cekme cvp" role="dialog" aria-label="${A.ara}"><div class="cvust"><button class="tutamac" data-kapat aria-label="${T.kapat}"></button><div class="cvara">${BUY}<input id="cvq" type="search" autocomplete="off" autocapitalize="characters" enterkeyhint="done" placeholder="${A.arap}" aria-label="${A.ara}"></div></div><div id="cvl">${cvSonuc("")}</div></section>`);
  if (tg) tg.BackButton.show();
  cekKapat($(".cekme")); $("#cvq").focus({ preventScroll: true });
}
function cvSec(k) {
  const o = cvUc === "x" ? "y" : "x"; if (CV[o] === k) CV[o] = CV[cvUc];      // aynı şey iki tarafa seçilirse yer değiştirir
  CV[cvUc] = k; cvDugmeler(); cvYaz();
}
function cvDugmeler() { for (const u of ["x", "y"]) { const b = document.querySelector(`[data-cvac=${u}]`); if (b) b.outerHTML = cvDugme(u); } }
const cvSay = (n, k) => say(n, n >= 1 || !n ? { maximumFractionDigits: cvPara(k) || n >= 1000 ? 2 : 4 } : { maximumSignificantDigits: 5 });
EKRAN.cevir = () => kart("", `<div class="cv"><label for="cva">${A.kaynak}</label><div class="gir"><input id="cva" inputmode="decimal" autocomplete="off" aria-label="${A.tutar}" value="${E(CV.a)}">${cvDugme("x")}</div>` +
  `<button class="cvd" data-cvd aria-label="${A.degis}">${svg("cevir")}</button><label for="cvs">${A.hedef}</label><div class="gir"><output id="cvs">…</output>${cvDugme("y")}</div></div><p class="ipucu" id="cvb"></p><div id="cvk"></div>`);
function cvYaz() {
  const s = $("#cvs"); if (!s) return;
  const a = cvDolar(CV.x), b = cvDolar(CV.y), n = oku(CV.a), k = [CV.x, CV.y].find(c => !cvPara(c));
  s.textContent = a && b ? cvSay(n * a / b, CV.y) : "…"; s.classList.toggle("uzun", s.textContent.length > 11);
  $("#cvb").textContent = a && b ? `1 ${cvAd(CV.x)} = ${cvSay(a / b, CV.y)} ${cvAd(CV.y)}` : A.bekle;
  $("#cvk").innerHTML = k ? `<button class="ana" data-ac="${E(k)}">${E(A.kur(cvAd(k)))}</button>` : "";
}
async function cvAl() {          // açıkken fiyatlar 20 saniyede bir yenilenir
  if (alt !== "cevir" || acik) return; cvYaz();
  if (Date.now() - cvSaat < 2e4) return; cvSaat = Date.now();
  try { await piyasa(); } catch (e) { cvSaat = 0; return; }
  if (alt !== "cevir" || acik) return;
  cvYaz(); const l = $("#cvl"); if (l && !$("#cvq").value && !$(".cekme").scrollTop) l.innerHTML = cvSonuc("");
}

// ---- piyasa listesinde yıldızla takip ----
const SEC = new Set(), takipte = s => COIN.some(c => c.src === "b" && c.s === s);
const YIL = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6L3.4 9.8l6-.8z"/></svg>`;
function piyasaSatir(s) {
  const f = F[s], v = takipte(s);
  return `<div class="satir yild"><button class="yil${v ? " var" : ""}" data-yil="${s}" aria-label="${E(A.yil(s))}" ${basili(v || SEC.has(s))}>${YIL}</button><button class="sg" data-ac="s${s}">${logo(s, "s" + s)}<span><b>${s}</b><small>${E(kisa(f.v))}</small></span><span class="ikat"><span class="fy${parla("s" + s, f.p)}">${fy(cev(f.p))}</span>${yzH(yz(f))}</span></button></div>`;
}
function yilBar() {
  const n = sekme === 2 && !acik ? SEC.size : 0; let b = $(".yilbar");
  if (!n) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.className = "yilbar"; b.innerHTML = `<button class="ana" data-yilek></button>`; document.body.append(b); }
  if (b.firstChild.textContent !== A.liste(n)) b.firstChild.textContent = A.liste(n);
}
function yildiz(s) {
  if (takipte(s)) return bildir(A.zaten(s));
  if (SEC.has(s)) SEC.delete(s);
  else if (V.p && COIN.length + SEC.size >= V.p[1]) return bildir(A.dolu(V.p[1]));
  else if (SEC.size >= 10 || ("adl,s" + [...SEC, s].join(".")).length > 42) return bildir(A.cok);
  else SEC.add(s);
  titre(); ciz();
}

// ---- alarm hedefi: hazır yüzdeler ve kendi yüzden ----
const kay = n => `<button data-kay="${n}" class="${n > 0 ? "art" : "dus"}">${n > 0 ? "+" : "−"}${TR ? "%" + Math.abs(n) : Math.abs(n) + "%"}</button>`;
const kayDugme = () => `<div class="hizli sekiz">${[5, 10, 25, 50, -5, -10, -25, -50].map(kay).join("")}</div><div id="kendi">${kendi()}</div>`;
function kendi() {
  const k = g.ky; if (!k) return `<button class="kyac" data-kyac>${A.kendi}</button>`;
  return `<div class="kendi">${[[1, A.art], [-1, A.az]].map(([y, a]) => `<button data-kyon="${y}" class="${y > 0 ? "art" : "dus"}" aria-label="${a}" ${basili(k.y === y)}>${y > 0 ? "+" : "−"}</button>`).join("")}<label class="gir"><input id="kyuz" inputmode="decimal" autocomplete="off" placeholder="12,5" aria-label="${A.yuzde}" value="${E(k.n)}"><span>%</span></label></div>`;
}
function kyUygula() {
  const n = oku(g.ky.n), p = simdi(); if (!p || !n || n > 10000 || g.ky.y < 0 && n >= 100) return;
  g.hedef = p * (1 + g.ky.y * n / 100); olcek(); cizgi(); yaz(1);
}

// ---- düzenli piyasa raporu ----
function raporKart() {
  const v = S.rp !== undefined ? S.rp : B.m == null ? "" : B.m;
  return kart(A.pr, `<p>${A.pra}</p>${secim("rp", ["", 24, 168, 12, 8, 4, 1].map(h => [h, A.s[h] + (PRO || h === "" || h >= 24 ? "" : " ⭐")]), v)}${PRO ? "" : `<p class="ipucu">${A.sf}</p>`}<button class="ana" data-rap="kaydet">${Z.kaydet}</button><button class="ikinci" data-rap="simdi">${Z.ozs}</button>`);
}
function rapor(i) {
  if (i === "simdi") return gonder({ k: "b", n: "rep:now" });
  const v = S.rp !== undefined ? S.rp : B.m == null ? "" : B.m;
  if (!PRO && v !== "" && +v < 24) return bildir(A.sf);
  gonder({ k: "rp", h: v === "" ? null : +v });
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); setTimeout(yilBar, 0); if (!b) return; const d = b.dataset;
  if (d.yil) yildiz(d.yil);
  else if ("yilek" in d) gonder({ k: "adl", s: [...SEC].join(".") });
  else if ("cvd" in d) { titre(); [CV.x, CV.y] = [CV.y, CV.x]; cvDugmeler(); cvYaz(); }
  else if (d.cvac) cvPencere(d.cvac);
  else if (d.cvsec) { titre(); cvSec(d.cvsec); }
  else if ("kyac" in d) { g.ky = { y: 1, n: "" }; $("#kendi").innerHTML = kendi(); $("#kyuz").focus(); }
  else if (d.kyon) { titre(); g.ky.y = +d.kyon; $("#kendi").querySelectorAll("[data-kyon]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.kyon === g.ky.y)); kyUygula(); }
  else if (d.rap) rapor(d.rap);
});
document.addEventListener("keydown", e => {          // klavyedeki Bitti: ilk sonucu seç
  if (e.key !== "Enter" || e.target.id !== "cvq") return; const b = $("#cvl .cvr"); e.preventDefault();
  if (b && e.target.value.trim()) { const k = b.dataset.cvsec; kapat(); cvSec(k); } else e.target.blur();
});
document.addEventListener("input", e => {
  if (e.target.id === "cva") { CV.a = e.target.value; cvYaz(); }
  else if (e.target.id === "cvq") { $("#cvl").innerHTML = cvSonuc(e.target.value); $(".cekme").scrollTop = 0; }
  else if (e.target.id === "kyuz") { g.ky.n = e.target.value; kyUygula(); }
});