"use strict";
// Çevirici, yıldızla takip, kendi yüzdeni yazma ve düzenli piyasa raporu ayarı
const A = TR ? { cevir: "Çevirici", para: "Para birimi", tum: "Bütün coin'ler", tutar: "Tutar", kaynak: "Çevrilecek", hedef: "Karşılığı", degis: "Yer değiştir", kur: s => `${s} için alarm kur`, bekle: "Fiyatlar geliyor…",
  yil: s => `${s} listeme ekle`, liste: n => n === 1 ? "Seçtiğim coin'i listeme ekle" : `${n} coin'i listeme ekle`, dolu: n => `Planında en çok ${n} coin takip edebilirsin.`, cok: "Önce seçtiklerini ekle, sonra devam et.", zaten: s => `${s} zaten listende. Çıkarmak için coin'i aç.`,
  kendi: "Kendi yüzdeni yaz", art: "Yükselince", az: "Düşünce", yuzde: "Yüzde", rap: "Raporlar", oz: "Günlük özet", pr: "Piyasa raporu", pra: "BTC ve ETH'nin durumu, kaç coin'in yükseldiği ve günün en çok yükselip düşenleri sohbetine gelir. Gece 00.00-08.00 arası gelmez.",
  s: { "": "Kapalı", 24: "Her gün 09.00", 168: "Pazartesi 09.00", 12: "12 saatte bir", 8: "8 saatte bir", 4: "4 saatte bir", 1: "Her saat" }, sf: "Günlük ve haftalık rapor ücretsiz. ⭐ işaretliler Premium üyelere özel.", tab: ["Piyasa raporu", "günlük", "saatlik"] }
  : { cevir: "Converter", para: "Currencies", tum: "All coins", tutar: "Amount", kaynak: "Convert", hedef: "To", degis: "Swap", kur: s => `Set an alert for ${s}`, bekle: "Loading prices…",
  yil: s => `Add ${s} to my list`, liste: n => n === 1 ? "Add this coin to my list" : `Add ${n} coins to my list`, dolu: n => `Your plan covers up to ${n} coins.`, cok: "Add the ones you picked first, then go on.", zaten: s => `${s} is already on your list. Open the coin to remove it.`,
  kendi: "Type your own percent", art: "Goes up", az: "Goes down", yuzde: "Percent", rap: "Reports", oz: "Daily summary", pr: "Market report", pra: "How BTC and ETH are doing, how many coins are up, and the day's biggest gainers and losers, sent to your chat. None between 00:00 and 08:00 Turkey time.",
  s: { "": "Off", 24: "Daily at 09:00", 168: "Mondays at 09:00", 12: "Every 12 hours", 8: "Every 8 hours", 4: "Every 4 hours", 1: "Every hour" }, sf: "Daily and weekly reports are free. The ones marked ⭐ are for Premium members.", tab: ["Market report", "daily", "hourly"] };
Y.m.cevir = A.cevir; Y.m.summary = A.rap; Z.prt.push(A.tab[0]);

// ---- çevirici ----
let eur = 0, cvSaat = 0;
const CV = { a: "1", x: "sBTC", y: TR ? "TRY" : "USD" };
const cvDolar = k => k === "USD" ? 1 : k === "TRY" ? (kur ? 1 / kur : 0) : k === "EUR" ? eur : (cvFiyat(k) || {}).p || 0;
const cvCoin = k => COIN.find(c => "i" + c.id === k), cvFiyat = k => k[0] === "i" ? cvCoin(k) && fiyat(cvCoin(k)) : F[k.slice(1)];
const cvPara = k => ["USD", "TRY", "EUR"].includes(k), cvAd = k => cvPara(k) ? { USD: "$", TRY: "₺", EUR: "€" }[k] : k[0] === "i" ? cvCoin(k).s : k.slice(1);
function cvSecenek(v) {
  const o = (k, a) => `<option value="${E(k)}"${k === v ? " selected" : ""}>${E(a)}</option>`, h = liste ? [...liste] : POP.slice();
  if (v[0] === "s" && !h.includes(v.slice(1)) && !cvPara(v)) h.push(v.slice(1));
  return `<optgroup label="${A.para}">${o("TRY", TR ? "₺ TL" : "₺ TRY")}${o("USD", "$ USD")}${eur ? o("EUR", "€ EUR") : ""}</optgroup>` +
    (COIN.length ? `<optgroup label="${T.coin}">${COIN.map(c => o("i" + c.id, c.s)).join("")}</optgroup>` : "") + `<optgroup label="${A.tum}">${h.sort().map(s => o("s" + s, s)).join("")}</optgroup>`;
}
const cvSay = (n, k) => say(n, n >= 1 || !n ? { maximumFractionDigits: cvPara(k) || n >= 1000 ? 2 : 4 } : { maximumSignificantDigits: 5 });
EKRAN.cevir = () => kart("", `<div class="cv"><label for="cva">${A.kaynak}</label><div class="gir"><input id="cva" inputmode="decimal" autocomplete="off" aria-label="${A.tutar}" value="${E(CV.a)}"><select id="cvx" aria-label="${A.kaynak}">${cvSecenek(CV.x)}</select></div>` +
  `<button class="cvd" data-cvd aria-label="${A.degis}">${svg("cevir")}</button><label for="cvy">${A.hedef}</label><div class="gir"><output id="cvs">…</output><select id="cvy" aria-label="${A.hedef}">${cvSecenek(CV.y)}</select></div></div><p class="ipucu" id="cvb"></p><div id="cvk"></div>`);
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
  const once = !!liste && !!eur;
  try { await piyasa(); } catch (e) { cvSaat = 0; return; }
  if (alt !== "cevir" || acik || !$("#cvx")) return;
  if (!once) { $("#cvx").innerHTML = cvSecenek(CV.x); $("#cvy").innerHTML = cvSecenek(CV.y); }
  cvYaz();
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
  else if ("cvd" in d) { titre(); [CV.x, CV.y] = [CV.y, CV.x]; $("#cvx").innerHTML = cvSecenek(CV.x); $("#cvy").innerHTML = cvSecenek(CV.y); cvYaz(); }
  else if ("kyac" in d) { g.ky = { y: 1, n: "" }; $("#kendi").innerHTML = kendi(); $("#kyuz").focus(); }
  else if (d.kyon) { titre(); g.ky.y = +d.kyon; $("#kendi").querySelectorAll("[data-kyon]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.kyon === g.ky.y)); kyUygula(); }
  else if (d.rap) rapor(d.rap);
});
document.addEventListener("input", e => {
  if (e.target.id === "cva") { CV.a = e.target.value; cvYaz(); }
  else if (e.target.id === "cvx" || e.target.id === "cvy") { CV[e.target.id[2]] = e.target.value; cvYaz(); }
  else if (e.target.id === "kyuz") { g.ky.n = e.target.value; kyUygula(); }
});