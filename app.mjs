import {
  hesapla, duzelt, VARSAYILAN, ampulYerleri, spiralUzunluk, derinlikBul, kontrolNoktalari,
  dagilim, enAzDizi, yuzeydeAmpulAralik, sayi, uzunlukYaz,
} from './core.mjs';

const $ = id => document.getElementById(id);
const SAYILAR = ['boy', 'taban', 'ampul', 'diziBoy', 'uca', 'watt', 'kablo', 'priz', 'elimdeki', 'saat', 'gun', 'fiyat', 'simTur', 'simPaket'];
const SECIMLER = ['yogunluk', 'sarma', 'susYogunluk'];
const KAYIT = 'agac-isigi-v1';
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

let sonuc, ampuller = [], simNoktalar = [];

// ---------- Girdiler ----------
function ham() {
  const g = {};
  for (const k of SAYILAR) g[k] = $(k).value.trim();
  for (const k of SECIMLER) g[k] = $(k).value;
  g.simSark = $('simSark').checked;
  if (g.elimdeki === '') g.elimdeki = 0;
  return g;
}

function doldur(g) {
  for (const k of SAYILAR) {
    const v = g[k] ?? VARSAYILAN[k];
    $(k).value = k === 'elimdeki' && !Number(String(v).replace(',', '.')) ? '' : String(v).replace('.', ',');
  }
  for (const k of SECIMLER) $(k).value = g[k] ?? VARSAYILAN[k];
  $('simSark').checked = g.simSark ?? VARSAYILAN.simSark;
}

function hatalariIsaretle(g) {
  const d = duzelt(g);
  for (const k of SAYILAR) {
    const v = String(g[k]);
    const n = Number(v.replace(',', '.'));
    $(k).classList.toggle('hatali', v !== '' && v !== '0' && d[k] !== n);
  }
}

function kaydet() {
  try {
    localStorage.setItem(KAYIT, JSON.stringify({ g: ham(), renk: $('renk').value, sim: $('gosterSim').checked, sus: $('gosterSus').checked, dondur: $('dondur').checked }));
  } catch { /* özel pencerede depo kapalı olabilir */ }
}

function yukle() {
  try { return JSON.parse(localStorage.getItem(KAYIT) || 'null'); } catch { return null; }
}

// ---------- Sonuç yazıları ----------
const cm = x => `${sayi(x, x < 10 ? 1 : 0)} cm`;

function ozetYaz(r) {
  const i = r.isik, g = r.g;
  let h = `<h2>Işık</h2><div class="dev">${i.dizi} dizi<small>${sayi(i.ampul)} ampul · ${uzunlukYaz(i.isikBoy)}</small></div>`;
  if (g.elimdeki > 0 && g.elimdeki !== i.onerilen) {
    h += `<p class="not">Seçtiğim yoğunluk için öneri <b>${i.onerilen} dizi</b> (${sayi(i.hedefAmpul)} ampul). Ben elimdeki ${g.elimdeki} diziyle hesapladım.</p>`;
  } else {
    h += `<p class="not">${sayi(r.H)} cm boy için her 30 cm'ye ${sayi(i.hedefAmpul / (r.H / 30))} ampul → en az ${sayi(i.hedefAmpul)} ampul.</p>`;
  }
  if (i.yetersiz) {
    h += `<p class="not uyari">Bu ışık tepeden tabana düz inmeye bile yetmiyor: ağacın ancak %${sayi(i.kapsama * 100)}'ine uzanır. En az <b>${enAzDizi(r)} dizi</b> gerekir.</p>`;
    return h;
  }
  h += `<div class="kutular">
    <div><b>${sayi(i.tur, 1)} tur</b><span>alttan tepeye</span></div>
    <div><b>${cm(i.turAralik)}</b><span>turlar arası (dikey)</span></div>
    <div><b>${cm(i.ampulAralik)}</b><span>dizide ampuller arası</span></div>
    <div><b>${r.zincirler.length}</b><span>ayrı fiş</span></div>
  </div>`;
  const d = dagilim(r);
  if (i.yogun) {
    h += `<p class="not uyari">Turlar 2 cm'den sık. Bu ağaç için ışık fazla; dizi sayısını azaltabilirim.</p>`;
  } else if (d.tur === 'esit') {
    h += `<p class="not">Yüzeyde turlar ${cm(i.egikAralik)}, ampuller ${cm(yuzeydeAmpulAralik(r))} arayla. İkisi yakın olduğu için ışıklar ağaca <b>eşit</b> dağılır.</p>`;
  } else if (d.tur === 'seyrekTur') {
    h += `<p class="not uyari">Turlar arası (${cm(i.egikAralik)}) ampuller arasından (${cm(yuzeydeAmpulAralik(r))}) çok büyük. Ağaçta yatay ışık çizgileri görünür, aralar karanlık kalır.</p>`;
  } else {
    h += `<p class="not uyari">Ampuller seyrek (${cm(yuzeydeAmpulAralik(r))}), turlar sık (${cm(i.egikAralik)}). Işık noktalı görünür; daha sık ampullü dizi daha iyi olur.</p>`;
  }
  return h;
}

function tarifYaz(r) {
  const i = r.isik, g = r.g;
  if (i.yetersiz) return `<h2>Nasıl sarayım?</h2><p class="not">Önce ışığı artırmam gerek.</p>`;
  const nokta = kontrolNoktalari(r);
  const adim = [];
  const ilk = r.zincirler[0];
  adim.push(`İlk dizinin fişli ucunu prizin olduğu tarafta, ağacın dibine koyuyorum. Alttan başlayıp yukarı sarıyorum.` +
    (ilk.uzatma > 0 ? ` Priz ${sayi(g.priz, g.priz % 1 ? 1 : 0)} m uzakta, dizinin kablosu ${sayi(g.kablo, 1)} m: <b>uzatma lazım</b>.` : ''));
  adim.push(`Her turda yaklaşık <b>${cm(i.turAralik)}</b> yukarı çıkıyorum. <b>${sayi(i.tur, 1)} tur</b> sonunda tepeye varıyorum.` +
    (g.sarma === 'derin' ? ' Kabloyu her dalda gövdeye doğru içeri sokup dalın ucuna geri çıkarıyorum.' : ''));
  adim.push(`Kontrol: ışığın dörtte biri bittiğinde yerden <b>${cm(nokta[0].yerden)}</b>, yarısı bittiğinde <b>${cm(nokta[1].yerden)}</b>, dörtte üçü bittiğinde <b>${cm(nokta[2].yerden)}</b> yukarıda olmalıyım. Ağacın altı geniş olduğu için ışığın çoğu aşağıda kalır.`);
  for (const z of r.zincirler.slice(1)) {
    const ad = z.diziler[0] === z.diziler[1] ? `${z.diziler[0]}. dizi` : `${z.diziler[0]}–${z.diziler[1]}. diziler`;
    adim.push(`<b>${ad}</b> ayrı fişle başlıyor: başlangıcı yerden <b>${cm(z.yerden)}</b> yukarıda. Fişi gövde boyunca aşağı indiriyorum; prize ${sayi(Math.ceil(z.gereken * 10) / 10, 1)} m kablo gerekiyor${z.uzatma > 0 ? `, dizinin kablosu ${sayi(g.kablo, 1)} m: <b>uzatma lazım</b>` : ''}.`);
  }
  adim.push(`Uç uca en fazla <b>${g.uca} dizi</b> takıyorum; paketin üstündeki sınırı geçmiyorum.`);
  if (r.sim.tur > 0) adim.push(`Işıktan sonra simi yukarıdan aşağı <b>${r.sim.tur} turda</b> sarıyorum, en son süsleri takıyorum.`);
  return `<h2>Nasıl sarayım?</h2><ol class="adimlar">${adim.map(a => `<li>${a}</li>`).join('')}</ol>`;
}

function listeYaz(r) {
  const g = r.g, satir = [];
  satir.push([`${r.isik.dizi}×`, `Işık dizisi<small>${sayi(g.ampul)} ampul, ${sayi(g.diziBoy, g.diziBoy % 1 ? 1 : 0)} m${g.elimdeki > 0 ? ' · elimde var' : ''}</small>`]);
  if (r.zincirler.length > 1) satir.push(['1×', `${r.zincirler.length} girişli çoklu priz<small>ağacın dibine; her fiş ayrı girişe</small>`]);
  const uzatma = Math.max(...r.zincirler.map(z => z.uzatma));
  if (uzatma > 0) satir.push(['1×', `Uzatma kablosu<small>fiş kablosu kısa kalıyor: en az ${sayi(Math.ceil(uzatma * 10) / 10, 1)} m daha gerek</small>`]);
  if (r.sim.paket > 0) satir.push([`${r.sim.paket}×`, `Sim<small>${sayi(g.simPaket, g.simPaket % 1 ? 1 : 0)} m'lik paket · toplam ${uzunlukYaz(r.sim.boy)} gerek</small>`]);
  const b = r.sus.boySay;
  if (b.buyuk) satir.push([`${b.buyuk}×`, `Büyük süs<small>alt üçte bire</small>`]);
  if (b.orta) satir.push([`${b.orta}×`, `Orta süs<small>ortaya</small>`]);
  if (b.kucuk) satir.push([`${b.kucuk}×`, `Küçük süs<small>tepeye yakın</small>`]);
  const e = r.elektrik;
  return `<div class="listeler">
    <div><h2>Alışveriş listesi</h2><table class="alis">${satir.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>
    <div><h2>Elektrik</h2>
      <table class="alis">
        <tr><td>${sayi(e.watt, e.watt % 1 ? 1 : 0)} W</td><td>bütün ışık açıkken</td></tr>
        <tr><td>${sayi(e.kwh, 1)} kWh</td><td>${g.gun} gün, günde ${sayi(g.saat, g.saat % 1 ? 1 : 0)} saat</td></tr>
        <tr><td>${sayi(e.tutar, 2)} TL</td><td>${sayi(g.fiyat, 2)} TL/kWh ile</td></tr>
      </table>
      <p class="not">Süsleri yüzeye eşit dağıttım: ağacın altı geniş olduğu için süslerin yarıdan fazlası alt üçte birde.</p>
    </div>
  </div>`;
}

// ---------- Çizim ----------
const tuval = $('tuval'), ctx = tuval.getContext('2d');
const W = 420, Hc = 500;
const RENKLER = {
  sicak: ['#ffd27a'], soguk: ['#d8f3ff'],
  renkli: ['#ff5a4e', '#ffcf3a', '#5fd7ff', '#5fcf7a', '#ff8a3d'],
};
const SUS_RENK = ['#c8322b', '#ffcf3a', '#5fd7ff', '#ff8a3d', '#fff1d2'];
const SUS_YARICAP = { buyuk: 7, orta: 5, kucuk: 3.5 };
const parilti = {};

function parlakResim(renk) {
  if (parilti[renk]) return parilti[renk];
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, renk); gr.addColorStop(0.45, renk + '55'); gr.addColorStop(1, renk + '00');
  x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  return (parilti[renk] = c);
}

function olcek() {
  const ust = 46, alt = 418;
  const k = Math.min((alt - ust) / sonuc.H, 370 / (2 * sonuc.R));
  return { k, tepe: alt - sonuc.H * k, cx: W / 2, alt };
}

// h: tepeden derinlik (cm), r: yarıçap (cm), aci: açı → ekran noktası + derinlik (−1 arka, +1 ön)
function izdus(o, h, r, aci, faz) {
  const a = aci + faz, s = Math.sin(a);
  return { x: o.cx + r * o.k * Math.cos(a), y: o.tepe + h * o.k + s * r * o.k * 0.16, on: s };
}

function agacCiz(o) {
  const R = sonuc.R * o.k, H = sonuc.H * o.k;
  // gövde ve saksı
  const govde = Math.max(10, R * 0.14);
  ctx.fillStyle = '#4a2a1a'; ctx.fillRect(o.cx - govde / 2, o.alt - 4, govde, 26);
  ctx.fillStyle = '#c8322b';
  ctx.beginPath(); ctx.moveTo(o.cx - 34, o.alt + 18); ctx.lineTo(o.cx + 34, o.alt + 18); ctx.lineTo(o.cx + 26, o.alt + 58); ctx.lineTo(o.cx - 26, o.alt + 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a02720'; ctx.fillRect(o.cx - 36, o.alt + 14, 72, 8);
  // dal katları: tepeden aşağı dişli kenar
  const kat = Math.max(5, Math.min(9, Math.round(sonuc.H / 30)));
  const gr = ctx.createLinearGradient(o.cx - R, 0, o.cx + R, 0);
  gr.addColorStop(0, '#0b2414'); gr.addColorStop(0.5, '#1a4a2a'); gr.addColorStop(1, '#0b2414');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(o.cx, o.tepe);
  for (let i = 1; i <= kat; i++) { const y = o.tepe + H * i / kat, r = R * i / kat; ctx.lineTo(o.cx + r, y); if (i < kat) ctx.lineTo(o.cx + r * 0.78, y - 2); }
  ctx.lineTo(o.cx + R * 0.9, o.alt + 4); ctx.lineTo(o.cx - R * 0.9, o.alt + 4);
  for (let i = kat; i >= 1; i--) { const y = o.tepe + H * i / kat, r = R * i / kat; if (i < kat) ctx.lineTo(o.cx - r * 0.78, y - 2); ctx.lineTo(o.cx - r, y); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(95, 207, 122, 0.10)'; ctx.lineWidth = 1;
  for (let i = 1; i < kat; i++) { const y = o.tepe + H * i / kat, r = R * i / kat * 0.78; ctx.beginPath(); ctx.moveTo(o.cx - r, y - 2); ctx.quadraticCurveTo(o.cx, y + 6, o.cx + r, y - 2); ctx.stroke(); }
}

function yildizCiz(o) {
  const cx = o.cx, cy = o.tepe - 10, d = 13, i2 = 5.5;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? i2 : d; ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
  ctx.closePath(); ctx.fillStyle = '#ffcf3a'; ctx.fill();
  ctx.drawImage(parlakResim('#ffcf3a'), cx - 24, cy - 24, 48, 48);
}

function simCiz(o, faz, onde) {
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.strokeStyle = onde ? 'rgba(255, 207, 58, 0.85)' : 'rgba(255, 207, 58, 0.18)';
  ctx.beginPath();
  let acik = false;
  for (const p of simNoktalar) {
    const q = izdus(o, p.h, p.r, p.aci, faz);
    if ((q.on > 0) === onde) { if (acik) ctx.lineTo(q.x, q.y + p.sark * o.k); else { ctx.moveTo(q.x, q.y + p.sark * o.k); acik = true; } }
    else acik = false;
  }
  ctx.stroke();
}

function susCiz(o, faz, onde) {
  sonuc.sus.susler.forEach((s, i) => {
    const q = izdus(o, s.h, s.r * 0.96, s.aci, faz);
    if ((q.on > 0) !== onde) return;
    const r = SUS_YARICAP[s.boy];
    ctx.globalAlpha = onde ? 1 : 0.2;
    ctx.fillStyle = SUS_RENK[i % SUS_RENK.length];
    ctx.beginPath(); ctx.arc(q.x, q.y + r * 0.6, r, 0, 2 * Math.PI); ctx.fill();
    if (onde) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(q.x - r * 0.35, q.y + r * 0.25, r * 0.3, 0, 2 * Math.PI); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
}

function ampulCiz(o, faz, zaman, onde) {
  const renkler = RENKLER[$('renk').value] || RENKLER.sicak;
  ampuller.forEach((p, i) => {
    const q = izdus(o, p.h, p.r, p.aci, faz);
    if ((q.on > 0) !== onde) return;
    const parla = 0.7 + 0.3 * Math.sin(zaman * 2.2 + i * 1.7);
    ctx.globalAlpha = onde ? parla * (0.55 + 0.45 * q.on) : 0.16;
    const boy = onde ? 13 : 9;
    ctx.drawImage(parlakResim(renkler[i % renkler.length]), q.x - boy / 2, q.y - boy / 2, boy, boy);
  });
  ctx.globalAlpha = 1;
}

function ciz(zaman = 0) {
  if (!sonuc) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (tuval.width !== W * dpr) { tuval.width = W * dpr; tuval.height = Hc * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, Hc);
  const o = olcek();
  const faz = $('dondur').checked && !azHareket ? zaman * 0.35 : 0.6;
  const sim = $('gosterSim').checked && simNoktalar.length, sus = $('gosterSus').checked;
  agacCiz(o);
  ampulCiz(o, faz, zaman, false);
  if (sim) simCiz(o, faz, false);
  if (sus) susCiz(o, faz, false);
  if (sim) simCiz(o, faz, true);
  if (sus) susCiz(o, faz, true);
  ampulCiz(o, faz, zaman, true);
  yildizCiz(o);
  ctx.fillStyle = 'rgba(201, 185, 160, 0.8)'; ctx.font = '600 12px Rubik, system-ui, sans-serif';
  ctx.fillText(`${sayi(sonuc.H)} cm × ${sayi(sonuc.g.taban)} cm · ${sayi(sonuc.isik.ampul)} ampul`, 12, 20);
  if (sonuc.isik.ampul > ampuller.length && ampuller.length) ctx.fillText(`(çizimde ${sayi(ampuller.length)} tanesi)`, 12, 36);
}

function simHazirla() {
  const { H, R, sim, g } = sonuc;
  simNoktalar = [];
  if (sim.tur <= 0) return;
  const T = spiralUzunluk(H, R, sim.tur), n = Math.max(200, sim.tur * 60);
  for (let i = 0; i <= n; i++) {
    const h = derinlikBul(H, R, sim.tur, T * i / n);
    const aci = 2 * Math.PI * sim.tur * h / H;
    // sarkıtınca her turda dört kez dallar arasında aşağı sarkar
    const sark = g.simSark ? 3 * Math.sin(aci * 2) ** 2 * (h / H) : 0;
    simNoktalar.push({ h, r: R * h / H, aci: aci + 1.3, sark });
  }
}

let animasyon = null;
function dongu(t) { ciz(t / 1000); animasyon = requestAnimationFrame(dongu); }
function animasyonAyarla() {
  if (animasyon) cancelAnimationFrame(animasyon);
  animasyon = null;
  if (azHareket) ciz(0); else animasyon = requestAnimationFrame(dongu);
}

// ---------- Akış ----------
function guncelle() {
  const g = ham();
  hatalariIsaretle(g);
  sonuc = hesapla(g);
  ampuller = ampulYerleri(sonuc, 1500);
  simHazirla();
  $('ozet').innerHTML = ozetYaz(sonuc);
  $('tarif').innerHTML = tarifYaz(sonuc);
  $('liste').innerHTML = listeYaz(sonuc);
  kaydet();
  if (azHareket) ciz(0);
}

const kayit = yukle();
doldur(kayit?.g || VARSAYILAN);
if (kayit) {
  if (kayit.renk in RENKLER) $('renk').value = kayit.renk;
  $('gosterSim').checked = kayit.sim !== false;
  $('gosterSus').checked = kayit.sus !== false;
  $('dondur').checked = kayit.dondur !== false;
}
document.querySelector('.sol').addEventListener('input', guncelle);
for (const id of ['renk', 'gosterSim', 'gosterSus', 'dondur']) $(id).addEventListener('input', () => { kaydet(); if (azHareket) ciz(0); });
$('sifirla').addEventListener('click', () => { doldur(VARSAYILAN); guncelle(); });
guncelle();
animasyonAyarla();
if (document.fonts) document.fonts.ready.then(() => ciz(0));
