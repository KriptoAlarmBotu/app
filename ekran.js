"use strict";
// Botun bütün bölümleri: menü ekranları, alarm ayarları, portföy, DEX araması, yönetici. Ortak işler app.js'te.
let alt = null, geldi = 4, onay = null, DEX = [], ham = "", dexIs = 0;      // alt: açık menü ekranı ("al:12" = alarm ayarı)
const ONCE = {};
// # işaretinden sonrası sunucuya gitmez: portföy, notlar, davet linki, yönetici sayıları
const K = (() => { try {
  const m = SON ? [0, SON.h] : /[#&?]h=([\w-]+)/.exec(location.hash);
  const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
  if (!SON && tg && q.get("d") && o.u) try { localStorage.setItem("son:" + o.u, JSON.stringify({ d: q.get("d"), h: m[1], t: Date.now() })); } catch (e) {}
  return o;
} catch (e) { return null; } })();
const PRO = !!(V.p && V.p[0]), B = K || {};
const BORSA = { binance: "Binance", btcturk: "BtcTurk", okx: "OKX", kucoin: "KuCoin", gate: "Gate.io", bitget: "Bitget", mexc: "MEXC", htx: "HTX" };
const DIL = { tr: "Türkçe", en: "English", ru: "Русский", uk: "Українська", es: "Español", pt: "Português", de: "Deutsch", fr: "Français", it: "Italiano", pl: "Polski", nl: "Nederlands", ro: "Română", el: "Ελληνικά", cs: "Čeština", sv: "Svenska", hu: "Magyar", id: "Indonesia", vi: "Tiếng Việt", ar: "العربية", fa: "فارسی" };
const Z = TR ? {
  gelismis: "Gelişmiş", kendi: "Kendi yüzdeni yaz", klavye: "Bunun için uygulamayı bot sohbetindeki mavi Uygulama düğmesinden aç.", uzun: "Not uzun geldi, biraz kısalt.", kop: "Metnin kopyalandı. Sohbette Başlat'a bas, sonra yapıştırıp gönder.",
  dex: "Diğer borsalar ve DEX", dexu: "Aynı adla sahte coin'ler olabilir. Emin değilsen kontrat adresini yapıştır.", ariyor: "Aranıyor…", botta: "Botta ara",
  lik: "likidite", ekle: "Listeme ekle", cikar: "Listemden çıkar", cikarOnay: "Çıkar ve alarmlarını sil", analiz: "Analiz kartını gönder", pr: "Premium",
  pfb: "Portföy", miktar: "Miktar", alis: "Alış fiyatı (isteğe bağlı)", kaydet: "Kaydet", pfsil: "Portföyden çıkar", deger: "Değeri", kz: "Kâr/zarar",
  pfbos: "Portföyün boş", pfbosa: "Coin'lerim'den bir coin aç, aşağıdaki Portföy bölümüne miktarını yaz.", toplam: "Toplam değer",
  k: { l: "Likidite düşünce", v: "Hacim patlayınca", rl: "RSI altına inince", rh: "RSI üstüne çıkınca" }, b: { l: "%", v: "kat", rl: "", rh: "" },
  kc: { l: (s, n) => `${s} likiditesi %${n} düşünce haber ver`, v: (s, n) => `${s} hacmi ${n} katına çıkınca haber ver`, rl: (s, n) => `${s} RSI ${n} altına inince haber ver`, rh: (s, n) => `${s} RSI ${n} üstüne çıkınca haber ver` },
  ks: { l: n => `likidite %${n} düşünce`, v: n => `hacim ${n} katına çıkınca`, rl: n => `RSI ${n} altına inince`, rh: n => `RSI ${n} üstüne çıkınca` },
  ki: { l: "Havuzdan para çekilirse seni uyarır.", v: "Hacim normalinin kaç katına çıkarsa haber verilsin?", rl: "1 saatlik RSI. 30'un altı aşırı satım sayılır.", rh: "1 saatlik RSI. 70'in üstü aşırı alım sayılır." },
  kyok: "Bu coin için gelişmiş alarm yok.", kpro: "Gelişmiş alarmlar Premium üyelere özel.",
  kombo: "Birleşik", kkur: "Birleşik alarmı kur", kipu: "Şartların hepsi aynı anda olunca bir kez haber verir.",
  ayar: "Ayarla", yon: "Yön", tekrar: "Tekrar", bir: "Bir kez", her: "Her geçişte", sure: "Süre", s: { 0: "Süresiz", 1: "1 gün", 7: "7 gün", 30: "30 gün" }, sus: "Sustur", su: { 0: "Kapalı", 1: "1 saat", 24: "1 gün" },
  not: "Not", notp: "Örnek: Buradan satacağım", alsil: "Alarmı sil", kadar: t => `${t} tarihine kadar`, suskun: t => `${t} saatine kadar susturuldu`,
  lsa: "Seçtiğin borsada yeni bir coin işleme açılınca haber veririm.", lsf: "Ücretsiz planda 1 borsa seçebilirsin, Premium'da hepsini.",
  oza: "Her gün seçtiğin saatte coin'lerinin fiyatını ve değişimini gönderirim.", ozk: "Kapalı", ozs: "Şimdi gönder", prgerek: "Bu özellik Premium üyelere özel.",
  prt: ["Coin", "Alarm", "Fiyat kontrolü", "Analiz ve gelişmiş alarm", "Günlük özet"], sinir: "sınırsız", dk: n => n + " dk", yok: "yok", var: "var", ucr: "Ücretsiz",
  pral: "100 Yıldız ile 30 gün Premium", pruz: "30 gün uzat (100 Yıldız)", prs: "Ödeme ekranı bot sohbetinde açılır. Telegram Yıldızı ile ödenir, otomatik yenilenmez.", kod: "Premium kodun var mı?", kodk: "Kodu kullan", kody: "KOD",
  dva: "Linkinden gelen arkadaşın ilk coin'ini ekleyince ikiniz de 3 gün Premium kazanırsınız.", dvn: (n, r) => `Linkinle gelen: ${n}. Hediye kazandıran: ${r}.`, dvp: "Arkadaşına gönder", dvk: "Linki kopyala", dvo: "Link kopyalandı",
  dvm: "Kripto fiyat alarmlarımı bu botla kuruyorum, ücretsiz deneyebilirsin 👇",
  yrd: ["Piyasa'dan bir coin seç ya da adını ara. Borsada olmayan coin'ler için kontrat adresini yapıştır.", "Sarı çizgiyi istediğin fiyata sürükle ya da yüzde seç.", "Sarı düğmeye bas. Fiyat oraya gelince bot sana mesaj atar.", "Alarmlarım'da alarma dokunup tekrar, süre, not ve susturma ayarlarını değiştir."],
  yre: "Uygulama yalnızca haber verir, yatırım tavsiyesi vermez.", rehber: "Ayrıntılı rehber", kosul: "Kullanım koşulları",
  dsa: "Sorununu yaz, yanıt bot sohbetinden gelir.", ona: "Aklındaki özelliği yaz, okuyoruz.", yazp: "Mesajın", gonder: "Gönder", dla: "Bot ve uygulama bu dilde yazar.",
  yon1: "Yönetici", y: ["kullanıcı", "aktif", "Premium", "coin", "alarm", "yıldız"]
} : {
  gelismis: "Advanced", kendi: "Type your own percent", klavye: "To do this, open the app with the blue App button in the bot chat.", uzun: "The note is too long, shorten it a little.", kop: "Your text is copied. Press Start in the chat, then paste and send it.",
  dex: "Other exchanges and DEX", dexu: "Fake coins may share the same name. If unsure, paste the contract address.", ariyor: "Searching…", botta: "Search in the bot",
  lik: "liquidity", ekle: "Add to my list", cikar: "Remove from my list", cikarOnay: "Remove it and delete its alerts", analiz: "Send the analysis card", pr: "Premium",
  pfb: "Portfolio", miktar: "Amount", alis: "Buy price (optional)", kaydet: "Save", pfsil: "Remove from portfolio", deger: "Value", kz: "Profit/loss",
  pfbos: "Your portfolio is empty", pfbosa: "Open one of your coins and type the amount in its Portfolio section.", toplam: "Total value",
  k: { l: "Liquidity drops", v: "Volume spikes", rl: "RSI falls below", rh: "RSI rises above" }, b: { l: "%", v: "x", rl: "", rh: "" },
  kc: { l: (s, n) => `Tell me when ${s} liquidity drops ${n}%`, v: (s, n) => `Tell me when ${s} volume hits ${n}x`, rl: (s, n) => `Tell me when ${s} RSI falls below ${n}`, rh: (s, n) => `Tell me when ${s} RSI rises above ${n}` },
  ks: { l: n => `liquidity drops ${n}%`, v: n => `volume hits ${n}x`, rl: n => `RSI falls below ${n}`, rh: n => `RSI rises above ${n}` },
  ki: { l: "Warns you if money is pulled from the pool.", v: "How many times its normal volume?", rl: "1-hour RSI. Below 30 counts as oversold.", rh: "1-hour RSI. Above 70 counts as overbought." },
  kyok: "No advanced alerts for this coin.", kpro: "Advanced alerts are for Premium members.",
  kombo: "Combined", kkur: "Set combined alert", kipu: "Fires once when all conditions are true at the same time.",
  ayar: "Edit", yon: "Direction", tekrar: "Repeat", bir: "Once", her: "Every crossing", sure: "Expires", s: { 0: "Never", 1: "1 day", 7: "7 days", 30: "30 days" }, sus: "Mute", su: { 0: "Off", 1: "1 hour", 24: "1 day" },
  not: "Note", notp: "Example: I'll sell here", alsil: "Delete alert", kadar: t => `until ${t}`, suskun: t => `muted until ${t}`,
  lsa: "I'll tell you when a new coin starts trading on the exchanges you pick.", lsf: "The free plan covers 1 exchange, Premium covers all.",
  oza: "Every day at the time you pick, I send your coins' prices and changes.", ozk: "Off", ozs: "Send it now", prgerek: "This feature is for Premium members.",
  prt: ["Coins", "Alerts", "Price checks", "Analysis and advanced alerts", "Daily summary"], sinir: "unlimited", dk: n => n + " min", yok: "no", var: "yes", ucr: "Free",
  pral: "30 days of Premium for 100 Stars", pruz: "Extend by 30 days (100 Stars)", prs: "Payment opens in the bot chat. You pay with Telegram Stars, and it doesn't renew by itself.", kod: "Have a Premium code?", kodk: "Use code", kody: "CODE",
  dva: "When a friend joins with your link and adds a first coin, you both get 3 days of Premium.", dvn: (n, r) => `Joined with your link: ${n}. Earned you a gift: ${r}.`, dvp: "Send to a friend", dvk: "Copy link", dvo: "Link copied",
  dvm: "I set my crypto price alerts with this bot, you can try it for free 👇",
  yrd: ["Pick a coin from the market or search for it. For coins not on exchanges, paste the contract address.", "Drag the yellow line to the price you want, or pick a percent.", "Press the yellow button. The bot messages you when the price gets there.", "Tap an alert under My alerts to change repeat, expiry, note and mute."],
  yre: "The app only notifies you. It gives no investment advice.", rehber: "Full guide", kosul: "Terms of use",
  dsa: "Describe the problem. The reply comes in the bot chat.", ona: "Tell us the feature you want. We read them all.", yazp: "Your message", gonder: "Send", dla: "The bot and the app use this language.",
  yon1: "Admin", y: ["users", "active", "Premium", "coins", "alerts", "stars"]
};
if (CEV) kat(Z, CEV.Z);
const kimlik = c => c.id ? { i: c.id } : c.adr ? { h: c.src, w: c.adr } : { s: c.s };
const saat = t => new Date(t * 1e3).toLocaleString(YER, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const kart = (b, i) => `<section class="kart">${b ? `<h3>${b}</h3>` : ""}${i}</section>`;
const secim = (ad, l, v, s) => `<div class="sec ${s || ""}">${l.map(([k, a]) => `<button data-sec="${ad}" data-v="${k}" ${basili(String(v) === String(k))}>${a}</button>`).join("")}</div>`;
const kutu = (id, p, v, b, m) => `<label class="gir kucuk"><input id="${id}" ${m === "yazi" ? "" : 'inputmode="decimal"'} autocomplete="off" placeholder="${p}" aria-label="${p}" value="${E(v == null ? "" : v)}"><span>${b || ""}</span></label>`;
function bildir(m) { document.querySelectorAll(".bildir").forEach(x => x.remove()); const e = document.createElement("div"); e.className = "bildir"; e.setAttribute("role", "status"); e.textContent = m; document.body.append(e); setTimeout(() => e.remove(), 3500); }

// ---- logo ve fiyat yanıp sönmesi ----
function logo(s, k) {
  const c = k && typeof k === "object" ? k : /^i/.test(k) ? COIN.find(x => "i" + x.id === k) : /^d/.test(k) ? DEX[+k.slice(1)] : null;
  const u = c && c.resim ? c.resim : c && c.adr ? `https://dd.dexscreener.com/ds-data/tokens/${encodeURIComponent(c.src)}/${encodeURIComponent(c.adr)}.png?size=lg` : `https://icon.gateimg.com/images/coin_icon/64/${encodeURIComponent(String(s).toLowerCase())}.png`;
  return `<i class="logo" data-l="${E(k && k.adr || k || s)}" aria-hidden="true" style="font-style:normal">${E(String(s)[0] || "?")}<img src="${E(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></i>`;
}
function parla(k, p) { const o = ONCE[k]; if (p) ONCE[k] = p; return !o || !p || o === p ? "" : p > o ? " yuk" : " dusu"; }

// ---- borsada olmayan coin'ler: DexScreener araması ----
function dexSonuc(n) {
  if (!aranan) return n ? "" : `<div class="bos">${Y.yok}</div>`;
  const l = DEX.map((c, i) => { const f = F["d" + c.adr]; return satir(c.s, f, `${c.src}, ${Z.lik} ${kisa(c.lik).replace(" " + Y.hac, "")}`, 0, "d" + i); }).join("");
  return `<p class="arabas">${Z.dex}</p>` + (dexIs === 1 ? `<div class="bos">${Z.ariyor}</div>` : l ? l + `<p class="arabas">${Z.dexu}</p>` : `<div class="bos">${n ? "" : Y.yok}</div>`);
}
let dexSaat = 0;
function dexAra() {
  clearTimeout(dexSaat); DEX = []; dexIs = ham.length > 1 ? 1 : 0;
  if (!dexIs) return;
  const q0 = ham;
  dexSaat = setTimeout(async () => {
    let d = [];
    try { d = (await (await fetch("https://api.dexscreener.com/latest/dex/search?q=" + encodeURIComponent(q0.slice(0, 120)))).json()).pairs || []; } catch (e) {}
    if (q0 !== ham) return;
    const g = new Set(), adres = q0.length > 24, im = {};
    for (const p of d) { const r = (p.info || {}).imageUrl; if (r && p.baseToken && !im[p.chainId + p.baseToken.address]) im[p.chainId + p.baseToken.address] = r; }      // görsel bilgisi olan herhangi bir havuzdan
    DEX = d.filter(p => p.baseToken && +p.priceUsd && ((p.liquidity || {}).usd || 0) >= (adres ? 0 : 1000) && (!adres || p.baseToken.address.toLowerCase() === q0.toLowerCase() || p.pairAddress.toLowerCase() === q0.toLowerCase()))
      .sort((a, b) => ((b.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0)).filter(p => { const k = p.chainId + p.baseToken.address; return !g.has(k) && g.add(k); }).slice(0, 8)
      .map(p => { const y = (p.priceChange || {}).h24, u = +p.priceUsd; F["d" + p.baseToken.address] = { p: u, o: y == null ? null : u / (1 + y / 100), v: (p.volume || {}).h24 };
        return { s: p.baseToken.symbol.slice(0, 15), src: p.chainId, adr: p.baseToken.address, lik: (p.liquidity || {}).usd || 0, havuz: p.pairAddress, resim: im[p.chainId + p.baseToken.address] }; });
    dexIs = 2; ciz();
  }, 450);
}
document.addEventListener("input", e => {
  if (e.target.id === "ara") { ham = e.target.value.trim(); dexAra(); aranan = aranan || (ham ? "?" : ""); ciz(); }
  if (e.target.id === "yuzkutu") { const n = oku(e.target.value); if (n >= .5 && n <= 1000) { g.yuzde = n; document.querySelectorAll("[data-yuz]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.yuz === n)); yaz(); } }
  if (e.target.id === "gkutu") { g.nx = oku(e.target.value); yaz(); }
});

// ---- alarmlar ----
const alarmNe = a => Z.ks[a.k] ? Z.ks[a.k](say(a.v)) : a.k === "p" ? (TR ? `%${say(a.v)} ${Y.p[a.d || ""]}` : `${Y.p[a.d || ""]} ${say(a.v)}%`) : !Y.yon[a.k] ? Y.diger : TR ? `${fy(a.v, a.c || "USD")} ${Y.yon[a.k]}` : `${Y.yon[a.k]} ${fy(a.v, a.c || "USD")}`;
const alarmEk = a => [a.z ? Z.suskun(saat(a.z)) : "", a.r ? Z.her : "", a.e ? Z.kadar(saat(a.e)) : "", (B.n || {})[a.id] || ""].filter(Boolean).join(", ");
let S = {};                      // açık ekrandaki seçimler
function alarmAyar(id) {
  const a = ALARM.find(x => x.id === id); if (!a) return "";
  const c = COIN.find(x => x.id === a.t) || { s: "?" };
  return kart("", `<p class="buyuk" style="font-size:28px">${E(c.s)}</p><p>${E(alarmNe(a))}</p>${alarmEk(a) ? `<p>${E(alarmEk(a))}</p>` : ""}`) +
    (a.k === "p" ? kart(Z.yon, secim("d", [["", Y.iki], ["u", Y.yuk1], ["d", Y.dus1]], S.d ?? a.d ?? "", "uc")) : "") +
    (a.k === "a" || a.k === "b" ? kart(Z.tekrar, secim("r", [[0, Z.bir], [1, Z.her]], S.r ?? (a.r ? 1 : 0))) : "") +
    kart(Z.sure, secim("e", [0, 1, 7, 30].map(n => [n, Z.s[n]]), S.e ?? (a.e ? "" : 0))) +
    kart(Z.sus, secim("z", [0, 1, 24].map(n => [n, Z.su[n]]), S.z ?? (a.z ? "" : 0), "uc")) +
    kart(Z.not, kutu("alnot", Z.notp, S.n ?? (B.n || {})[a.id], "", "yazi")) +
    `<div class="kur"><button class="ana" data-is="alkaydet">${Z.kaydet}</button><button class="ikinci tehlike" data-sil="${a.id}">${Z.alsil}</button></div><div class="son"></div>`;
}

// ---- gelişmiş alarm (coin ekranı) ----
const turler = c => (c.adr ? ["l", "v"] : F[c.s] ? ["rl", "rh"] : []).concat("k");   // k: birleşik alarm
const KT = { a: "↑ $", b: "↓ $", u: "↑ %", d: "↓ %", l: "RSI ↓", h: "RSI ↑" };          // çeviri gerekmez
const kombSatir = x => x.t === "a" || x.t === "b" ? `${x.t === "a" ? "↑" : "↓"} ${fy(cev(x.v))}`
  : x.t === "u" || x.t === "d" ? `${x.t === "u" ? "↑" : "↓"} ${TR ? "%" + say(x.v) : say(x.v) + "%"}`
  : `${KT[x.t]} ${say(x.v)}`;
const kombSpec = l => l.map(x => x.t + sade(x.v).replace(".", "d")).join("-");
function gelismisCiz() {
  const t = turler(acik), ilk = { l: 30, v: 5, rl: 30, rh: 70, k: 0 };
  if (!t.length) { $("#kur").innerHTML = `<p class="ipucu">${Z.kyok}</p>`; return; }
  if (!t.includes(g.ne)) { g.ne = t[0]; g.nx = ilk[g.ne]; }
  const ad = k => k === "k" ? Z.kombo : Z.k[k];
  const sec = `<div class="sec">${t.map(k => `<button data-gne="${k}" data-ilk="${ilk[k]}" ${basili(g.ne === k)}>${ad(k)}</button>`).join("")}</div>`;
  if (g.ne === "k") { $("#kur").innerHTML = sec + komboGovde(); yaz(1); return; }
  $("#kur").innerHTML = sec + kutu("gkutu", Z.k[g.ne], say(g.nx), Z.b[g.ne]) +
    (PRO ? `<button class="ana" data-kur></button><p class="ipucu" id="ipucu"></p>` : `<button class="ana" data-menu="premium">${Y.gec}</button><p class="ipucu" id="ipucu">${Z.kpro}</p>`);
  yaz(1);
}
function komboTurler() {                       // fiyat ve yüzde her coinde, RSI yalnız borsa coinlerinde
  return ["a", "b", "u", "d"].concat(F[acik.s] && !acik.adr ? ["l", "h"] : []);
}
function komboGovde() {
  g.kl = g.kl || []; g.kt = komboTurler().includes(g.kt) ? g.kt : "b";
  const eklenen = g.kl.map((x, n) => `<button class="satir ksat" data-ksil="${n}"><span>${kombSatir(x)}</span><b>×</b></button>`).join("");
  const dolu = g.kl.length >= 3;
  return `<div class="sec alti">${komboTurler().map(k => `<button data-kt="${k}" ${basili(g.kt === k)}>${KT[k]}</button>`).join("")}</div>` +
    (dolu ? "" : `<div class="kekle">${kutu("kkutu", KT[g.kt], "", g.kt === "a" || g.kt === "b" ? (para === "TRY" ? "₺" : "$") : g.kt === "u" || g.kt === "d" ? "%" : "RSI")}<button class="ikinci" data-kadd>+</button></div>`) +
    (eklenen || "") +
    `<button class="ana" data-kur ${g.kl.length < 2 ? "disabled" : ""}>${Z.kkur}</button><p class="ipucu" id="ipucu">${g.kl.length < 2 ? Z.kipu : g.kl.map(kombSatir).join("  +  ")}</p>`;
}
function gelismisYaz(b, i) {
  if (g.ne === "k") return;                    // kombo kendi düğmesini komboGovde'de yazar
  const [a, c] = { l: [5, 99], v: [2, 100], rl: [5, 95], rh: [5, 95] }[g.ne] || [1, 0];
  b.disabled = !(g.nx >= a && g.nx <= c); b.textContent = Z.kc[g.ne](acik.s, say(g.nx || 0)); i.textContent = Z.ki[g.ne];
}
// ---- coin ekranının altı: liste, portföy, analiz ----
function ekCiz() {
  const c = acik, e = $("#ek"); if (!e) return;
  if (!c.id) { e.innerHTML = `<div class="kur"><button class="ikinci" data-is="ekle">${Z.ekle}</button></div><div class="son"></div>`; return; }
  const h = (B.f || {})[c.id], p = simdi();
  e.innerHTML = kuruluKart() + (K ? kart(Z.pfb, (h && p ? pfSatir(h, p) : "") + kutu("pfm", Z.miktar, h ? sayTam(h[0]) : "", E(c.s)) + kutu("pfa", Z.alis, h && h[1] ? tam(cev(h[1])) : "", para === "TRY" ? "₺" : "$") +
    `<button class="ikinci yesil" data-is="pf">${Z.kaydet}</button>${h ? `<button class="ikinci tehlike" data-is="pfsil">${Z.pfsil}</button>` : ""}`) : "") +
    `<div class="kur"><button class="ikinci" data-is="analiz">${Z.analiz}${PRO ? "" : " ⭐"}</button><button class="ikinci tehlike" data-is="cikar">${Z.cikar}</button></div><div class="son"></div>`;
}
const sayTam = n => say(n, { maximumFractionDigits: 12 });
const kz = (d, c) => `<span class="${d >= 0 ? "art" : "dus"}">${d >= 0 ? "+" : "−"}${fy(Math.abs(cev(d)))} (${TR ? "%" : ""}${say(Math.abs(d / c * 100), { maximumFractionDigits: 1 })}${TR ? "" : "%"})</span>`;
const pfSatir = (h, p) => `<p>${Z.deger}: ${sayTam(h[0])} × ${fy(cev(p))} = <b>${fy(cev(h[0] * p))}</b></p>${h[1] ? `<p>${Z.kz}: ${kz(h[0] * (p - h[1]), h[0] * h[1])}</p>` : ""}`;

// ---- menü ----
const menuGovde = () => /^al:/.test(alt) ? alarmAyar(+alt.slice(3)) : (EKRAN[alt] || (() => ""))();
const altBaslik = () => /^al:/.test(alt) ? Z.ayar : alt === "adm" ? Z.yon1 : Y.m[alt] || Y.s4;
const yazEkran = (n, a) => () => kart("", `<p>${a}</p><textarea id="yazi" maxlength="1500" placeholder="${Z.yazp}" aria-label="${Z.yazp}"></textarea><button class="ana" data-is="yaz" data-n="${n}">${Z.gonder}</button>`);
const link = () => `https://t.me/${BOT}?start=ref_${B.u}`;
const EKRAN = {
  portfolio() {
    const f = COIN.filter(c => (B.f || {})[c.id]); if (!f.length) return `<div class="bos"><strong>${Z.pfbos}</strong>${Z.pfbosa}<br><button class="ana" data-sekme="1">${Y.s1}</button></div>`;
    let t = 0, m = 0, md = 0;
    const s = f.map(c => { const h = B.f[c.id], p = (fiyat(c) || {}).p; if (p) { t += h[0] * p; if (h[1]) { m += h[0] * h[1]; md += h[0] * p; } }
      return `<button class="alarm" data-ac="i${c.id}">${logo(c.s, "i" + c.id)}<span><b>${E(c.s)}</b><u>${sayTam(h[0])}${p ? ` × ${fy(cev(p))}` : ""}</u></span><span style="text-align:right"><b>${p ? fy(cev(h[0] * p)) : "…"}</b>${p && h[1] ? kz(h[0] * (p - h[1]), h[0] * h[1]) : ""}</span></button>`; }).join("");
    return kart("", `<p>${Z.toplam}</p><p class="buyuk">${fy(cev(t))}</p>${m ? `<p>${Z.kz}: ${kz(md - m, m)}</p>` : ""}${dagilim(f, t)}`) + pfKart() + `<div class="son"></div>${s}`;
  },
  listing() { const s = S.ls = S.ls || new Set(B.l || []);
    return kart("", `<p>${Z.lsa}</p><div class="sec">${Object.entries(BORSA).map(([k, a]) => `<button data-borsa="${k}" ${basili(s.has(k))}>${a}</button>`).join("")}</div>${PRO ? "" : `<p class="ipucu">${Z.lsf}</p>`}<button class="ana" data-is="ls">${Z.kaydet}</button>`); },
  summary() { const v = S.su !== undefined ? S.su : B.s == null ? "" : B.s;
    return raporKart() + kart(A.oz, `<p>${Z.oza}</p>${secim("su", [["", Z.ozk], ...[8, 9, 12, 18, 21].map(h => [h, String(h).padStart(2, "0") + ":00"])], v, "uc")}${PRO ? `<button class="ana" data-is="su">${Z.kaydet}</button><button class="ikinci" data-is="oz">${Z.ozs}</button>` : `<p class="ipucu">${Z.prgerek}</p><button class="ana" data-menu="premium">${Y.gec}</button>`}`) + `<div class="son"></div>`; },
  premium() { const P = V.p || [];
    const r = [[String(P[4] ?? 3), String(P[7] ?? 100)], [String(P[5] ?? 10), Z.sinir], [Z.dk(P[6] ?? 5), Z.dk(P[8] ?? 1)],
               [Z.yok, Z.var], [Z.yok, Z.var], [A.tab[1], A.tab[2]]];
    return kart("", `<div class="tablo"><span></span><b>${Z.ucr}</b><b>Premium</b>${Z.prt.map((a, i) => `<span>${a}</span><b>${r[i][0]}</b><b>${r[i][1]}</b>`).join("")}</div><button class="ana" data-bot="premium">${PRO ? Z.pruz : Z.pral}</button><p class="ipucu">${Z.prs}</p>`) +
      kart(Z.kod, kutu("kod", Z.kody, "", "", "yazi") + `<button class="ikinci" data-is="kod">${Z.kodk}</button>`) + `<div class="son"></div>`; },
  invite: () => kart("", `<p>${Z.dva}</p><p>${Z.dvn(...(B.r || [0, 0]))}</p><button class="ana" data-is="paylas">${Z.dvp}</button><button class="ikinci" data-is="kopya">${Z.dvk}</button>`),
  help: () => kart("", `<ol>${Z.yrd.map(a => `<li>${a}</li>`).join("")}</ol><p>${Z.yre}</p><button class="ikinci" data-is="rehber">${Z.rehber}</button><button class="ikinci" data-dugme="terms">${Z.kosul}</button>`),
  support: yazEkran("support", Z.dsa), suggest: yazEkran("suggest", Z.ona),
  lang: () => kart("", `<p>${Z.dla}</p>${secim("lg", Object.entries(DIL), V.l)}`),
  adm() {
    const d = (n, a, s) => `<button class="${s || ""}" data-${onay === n ? "dugme" : "onay"}="${n}">${onay === n ? "Emin misin? Dokun" : a}</button>`, t = (n, a) => `<button data-dugme="adm:${n}">${a}</button>`, k = (n, a) => `<button data-komut="${n}">${a}</button>`;
    return kart("", `<div class="sayi">${Z.y.map((a, i) => `<div><b>${say(B.a[i])}</b><span>${a}</span></div>`).join("")}</div>`) +
      kart("Raporlar", `<div class="sec">${t("stats", "📊 İstatistik")}${t("src", "📈 Reklam kaynakları")}${k("rapor", "🗓 Haftalık rapor")}${k("kodlar", "🎟 Premium kodları")}${k("kanal", "📣 Kanal durumu")}${k("kalkan", "🛡 Kalkan")}${t("health", "🩺 Durum")}${t("log", "📋 Son kayıtlar")}</div>`) +
      kart("Duyuru", `<p>Önce önizleme gelir. Sohbette onaylamadan kimseye gitmez.</p><div class="sec">${[5, 15, 30, 60].map(m => t("maint:" + m, `🔧 Bakım ${m === 60 ? "1 saat" : m + " dk"}`)).join("")}${t("back", "✅ Bakım bitti")}${t("upd", "🆕 Güncelleme")}${t("backupd", "✅ Güncelleme bitti")}${B.a[6] ? t("noback", "❌ Bekleyeni iptal et") : ""}</div><textarea id="yazi" maxlength="1500" placeholder="Kendi duyuru metnin" aria-label="Kendi duyuru metnin"></textarea><button class="ikinci" data-is="yaz" data-n="bcast">Önizlemeyi gönder</button>`) +
      kart("Reklam linki", kutu("kaynak", "Kaynak adı, örneğin tiktok", "", "", "yazi") + `<button class="ikinci" data-is="kaynak">Linki kopyala</button>`) +
      kart("Bakım", `<div class="sec">${t("backup", "💾 Yedek al")}${t("clean", "🧹 Eski verileri temizle")}${d("adm:restart:go", "♻️ Yeniden başlat")}${d("adm:crash:go", "💥 Çökme testi")}${d("adm:freeze:go", "🧊 Donma testi")}</div>`) + `<div class="son"></div>`;
  }
};
function menu(k) {
  titre();
  if (k === "site") { const u = "https://kriptoalarmbotu.netlify.app/" + (TR ? "" : "en/"); return tg ? tg.openLink(u) : open(u, "_blank", "noopener"); }
  if (k === "kanal") return tme("https://t.me/kriptofiyatalarmi");
  if (!K && ["portfolio", "listing", "summary", "invite"].includes(k)) return botta(k);     // kişisel bilgi gelmediyse sohbette aç
  if (!KLAVYE && (k === "support" || k === "suggest")) return botta(k);   // uzun metin bağlantıya sığmaz: kutu yerine sohbette yazdır
  if (acik) { acik = null; g = null; }
  ekranAc(k);
}
function botta(k) { if (KLAVYE) tg.sendData(JSON.stringify({ k: "m", n: k })); else { tme(`https://t.me/${BOT}?start=mn_${k}`); if (tg) setTimeout(() => tg.close(), 400); } }
// Mavi düğmeden açılınca istek, sohbette Başlat'a basılan imzalı bir bağlantıyla döner (en çok 64 karakter)
function baglan(o) {
  const git = (p, ms = 0) => { titre("ok"); setTimeout(() => { tme(`https://t.me/${BOT}?start=${p}`); setTimeout(() => tg.close(), 400); }, ms); };
  const kac = v => String(v).replace(/[%,]/g, encodeURIComponent), l = [o.k];
  for (const [k, v] of Object.entries(o)) if (k !== "k" && v !== undefined && !(k === "c" && v === "USD") && !(k === "u" && v === "USD"))
    l.push(k + (o.k === "ls" ? v.map(x => Object.keys(BORSA).indexOf(x)).join("") : v === null ? "" : kac(v)));
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(l.join(",")))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (b.length <= 56) return git("mj" + B.k + b);
  if (o.w && /^\w{11,60}$/.test(o.w)) return git("mw" + o.w);
  if (o.k === "w") { kopyala(o.t, Z.kop); return o.n === "bcast" ? baglan({ k: "b", n: "adm:panel" }) : git("mn_" + o.n, 1800); }
  bildir(Z.uzun);
}
function tekrar() { const y = scrollY, n = $("#alnot"); if (n) S.n = n.value; $("#liste").innerHTML = menuGovde(); scrollTo(0, y); }
const deger = id => ($("#" + id) || { value: "" }).value.trim();
async function kopyala(m, n) { try { await navigator.clipboard.writeText(m); } catch (e) { const t = document.createElement("textarea"); t.value = m; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } bildir(n); titre("ok"); }
function ekTik(d, b) {           // bu dosyanın düğmeleri; işlediyse true
  if (d.al) { ekranAc("al:" + d.al); return true; }
  if (d.sec) { titre(); if (d.sec === "lg") { gonder({ k: "lg", c: d.v }); return true; } S[d.sec] = d.v; tekrar(); return true; }
  if (d.borsa) { titre(); const s = S.ls; if (s.has(d.borsa)) s.delete(d.borsa); else { if (!PRO) s.clear(); s.add(d.borsa); } tekrar(); return true; }
  if (d.gne) { titre(); g.ne = d.gne; g.nx = +d.ilk; gelismisCiz(); return true; }
  if (d.kt) { titre(); g.kt = d.kt; gelismisCiz(); return true; }
  if ("ksil" in d) { titre(); g.kl.splice(+d.ksil, 1); gelismisCiz(); return true; }
  if ("kadd" in d) {
    const e = $("#kkutu"), v = oku(e ? e.value : "");
    const dolar = g.kt === "a" || g.kt === "b" ? (para === "TRY" && kur ? v / kur : v) : v;
    if (!dolar || (g.kt === "l" || g.kt === "h") && (dolar < 5 || dolar > 95)) { titre(); return true; }
    g.kl = (g.kl || []).filter(x => x.t !== g.kt).concat({ t: g.kt, v: dolar }).slice(0, 3);
    gelismisCiz(); return true;
  }
  if (d.bot) { botta(d.bot); return true; }
  if (d.dugme) { gonder({ k: "b", n: d.dugme }); return true; }
  if (d.komut) { gonder({ k: "c", n: d.komut }); return true; }
  if (d.onay) { titre(); onay = d.onay; tekrar(); return true; }
  if (!d.is) return false;
  const i = d.is;
  if (i === "alkaydet") {
    const a = ALARM.find(x => x.id === +alt.slice(3)), o = { k: "as", a: a.id }, n = deger("alnot");
    if (S.d !== undefined) o.d = S.d; for (const k of ["r", "e", "z"]) if (S[k] !== undefined) o[k] = +S[k];
    if (n !== ((B.n || {})[a.id] || "")) o.n = n.slice(0, 100);
    Object.keys(o).length > 2 ? gonder(o) : geri();
  }
  else if (i === "ekle") gonder(Object.assign({ k: "add" }, kimlik(acik)));
  else if (i === "cikar") { b.dataset.is = "cikarok"; b.textContent = Z.cikarOnay; titre(); }
  else if (i === "cikarok") gonder({ k: "rm", i: acik.id });
  else if (i === "analiz") PRO ? gonder({ k: "b", n: "ana:" + acik.id }) : menu("premium");
  else if (i === "pf") { const m = oku(deger("pfm")), a = oku(deger("pfa")); if (m) gonder({ k: "pf", i: acik.id, q: m, c: a || undefined, u: para }); else $("#pfm").focus(); }
  else if (i === "pfsil") gonder({ k: "pf", i: acik.id, q: 0 });
  else if (i === "ls") gonder({ k: "ls", e: [...S.ls] });
  else if (i === "su") gonder({ k: "su", h: S.su === undefined ? B.s ?? null : S.su === "" ? null : +S.su });
  else if (i === "oz") gonder({ k: "b", n: "sum:now" });
  else if (i === "yaz") { const m = deger("yazi"); m ? gonder({ k: "w", n: d.n, t: m }) : $("#yazi").focus(); }
  else if (i === "kod") { const m = deger("kod"); m ? gonder({ k: "w", n: "code", t: m }) : $("#kod").focus(); }
  else if (i === "paylas") tme(`https://t.me/share/url?url=${encodeURIComponent(link())}&text=${encodeURIComponent(Z.dvm)}`);
  else if (i === "kopya") kopyala(link(), Z.dvo);
  else if (i === "kaynak") { const m = deger("kaynak").toLowerCase().replace(/[çğıöşü ]/g, c => "cgiosu_"["çğıöşü ".indexOf(c)]).replace(/[^a-z0-9_-]/g, "").slice(0, 40); m ? kopyala(`https://t.me/${BOT}?start=src_${m}`, "Reklam linki kopyalandı") : $("#kaynak").focus(); }
  else if (i === "rehber") { const u = "https://kriptoalarmbotu.netlify.app/" + (TR ? "rehber/telegram-kripto-fiyat-alarmi-nasil-kurulur/" : "en/guides/how-to-set-a-crypto-price-alert-on-telegram/"); tg ? tg.openLink(u) : open(u, "_blank", "noopener"); }
  return true;
}
