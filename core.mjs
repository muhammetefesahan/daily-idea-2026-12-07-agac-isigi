// Ağaç Işığı: yılbaşı ağacına kaç dizi ışık, kaç tur, ne kadar sim ve kaç süs gerektiğini hesaplar.
// Ağacı bir koni gibi düşünüyorum: tepe sivri, taban çapı D, boyu H. Uzunluklar cm, ışık dizileri m.

export const YOGUNLUK = { az: 50, normal: 100, bol: 150 };      // her 30 cm boy için ampul
export const SUS_YOGUNLUK = { az: 6, normal: 10, bol: 15 };      // her 30 cm boy için süs
export const SARMA = { dis: 1, derin: 1.5 };                     // dallara girerek sarınca ışık daha çok harcanır
export const SARKMA = 1.3;                                        // sarkıtılarak asılan sim için pay
export const KABLO_PAY = 0.1;                                     // m: bu kadarlık açık, kabloyu gerip ağacı biraz kaydırınca kapanır
export const ALTIN_ACI = Math.PI * (3 - Math.sqrt(5));            // ≈ 137,5°

export const VARSAYILAN = {
  boy: 180, taban: 110,
  yogunluk: 'normal', sarma: 'derin', elimdeki: 0,
  ampul: 100, diziBoy: 10, uca: 3, watt: 5, kablo: 1.5, priz: 1,
  saat: 6, gun: 30, fiyat: 3,
  simTur: 6, simSark: true, simPaket: 3,
  susYogunluk: 'normal',
};

const sayiAl = (v, min, max, vars) => {
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : vars;
};

/** Gelen değerleri sınırlar içine alır; geçersiz olan varsayılana döner. */
export function duzelt(g = {}) {
  const V = VARSAYILAN;
  return {
    boy: sayiAl(g.boy, 30, 600, V.boy),
    taban: sayiAl(g.taban, 10, 400, V.taban),
    yogunluk: g.yogunluk in YOGUNLUK ? g.yogunluk : V.yogunluk,
    sarma: g.sarma in SARMA ? g.sarma : V.sarma,
    elimdeki: Math.round(sayiAl(g.elimdeki, 0, 100, V.elimdeki)),
    ampul: Math.round(sayiAl(g.ampul, 10, 2000, V.ampul)),
    diziBoy: sayiAl(g.diziBoy, 0.5, 100, V.diziBoy),
    uca: Math.round(sayiAl(g.uca, 1, 50, V.uca)),
    watt: sayiAl(g.watt, 0, 500, V.watt),
    kablo: sayiAl(g.kablo, 0, 20, V.kablo),
    priz: sayiAl(g.priz, 0, 30, V.priz),
    saat: sayiAl(g.saat, 0, 24, V.saat),
    gun: Math.round(sayiAl(g.gun, 0, 120, V.gun)),
    fiyat: sayiAl(g.fiyat, 0, 100, V.fiyat),
    simTur: Math.round(sayiAl(g.simTur, 0, 40, V.simTur)),
    simSark: typeof g.simSark === 'boolean' ? g.simSark : V.simSark,
    simPaket: sayiAl(g.simPaket, 0.5, 50, V.simPaket),
    susYogunluk: g.susYogunluk in SUS_YOGUNLUK ? g.susYogunluk : V.susYogunluk,
  };
}

// ---------- Koni üstünde sarmal ----------
// Tepeden h kadar aşağıda yarıçap r = R·h/H, açı θ = 2πN·h/H.
// ds/dh = √(A + B·h²), A = 1 + (R/H)², B = (2πN·R/H²)². Bunun integrali kapalı biçimde var.
function katsayi(H, R, N) {
  return { A: 1 + (R / H) ** 2, B: (2 * Math.PI * N * R / (H * H)) ** 2 };
}

/** Tepeden h kadar aşağıya inen sarmal parçasının uzunluğu (cm). */
export function kismiUzunluk(H, R, N, h) {
  const { A, B } = katsayi(H, R, N);
  if (B === 0) return h * Math.sqrt(A);
  const kB = Math.sqrt(B);
  return 0.5 * (h * Math.sqrt(A + B * h * h) + (A / kB) * Math.asinh(h * kB / Math.sqrt(A)));
}

/** Tepeden tabana N tur dönen sarmalın uzunluğu (cm). */
export const spiralUzunluk = (H, R, N) => kismiUzunluk(H, R, N, H);

/** Koninin yan yüzeyinde tepeden tabana düz çizgi (eğik yükseklik). */
export const egikBoy = (H, R) => Math.hypot(H, R);

/** Tepeden ölçülen yay uzunluğu L'ye denk gelen derinlik h (ikiye bölme). */
export function derinlikBul(H, R, N, L) {
  if (L <= 0) return 0;
  const T = spiralUzunluk(H, R, N);
  if (L >= T) return H;
  let a = 0, b = H;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (kismiUzunluk(H, R, N, m) < L) a = m; else b = m;
  }
  return (a + b) / 2;
}

/** Uzunluğu tam L olan sarmalın tur sayısı. L koni eğik boyundan kısaysa null. */
export function turBul(H, R, L) {
  if (L < egikBoy(H, R)) return null;
  let a = 0, b = 1;
  while (spiralUzunluk(H, R, b) < L) { b *= 2; if (b > 1e6) return Infinity; }
  for (let i = 0; i < 70; i++) {
    const m = (a + b) / 2;
    if (spiralUzunluk(H, R, m) < L) a = m; else b = m;
  }
  return (a + b) / 2;
}

/** Sarmal üzerinde tepeden yay uzunluğu L olan nokta: derinlik, yarıçap, açı (radyan). */
export function sarmalNokta(H, R, N, L) {
  const h = derinlikBul(H, R, N, L);
  return { h, r: R * h / H, aci: 2 * Math.PI * N * h / H };
}

// ---------- Süsler ----------
// Koninin yan yüzeyini açınca bir daire dilimi çıkar. Tepeden s uzaklığa kadar alan s² ile büyür.
// k'inci süsü s = S·√((k+½)/n) uzaklığa ve k·altın açı yönüne koyunca süsler yüzeye eşit dağılır.
export function susNoktalari(n, H, R) {
  const S = egikBoy(H, R), out = [];
  for (let k = 0; k < n; k++) {
    const oran = Math.sqrt((k + 0.5) / n);
    const h = H * oran;
    const boy = oran > 2 / 3 ? 'buyuk' : oran > 1 / 3 ? 'orta' : 'kucuk';
    out.push({ h, r: R * oran, aci: (k * ALTIN_ACI) % (2 * Math.PI), s: S * oran, boy });
  }
  return out;
}

// ---------- Ana hesap ----------
export function hesapla(girdi) {
  const g = duzelt(girdi);
  const H = g.boy, R = g.taban / 2;
  const katsay = SARMA[g.sarma];

  const hedefAmpul = Math.ceil(H / 30 * YOGUNLUK[g.yogunluk]);
  const onerilen = Math.max(1, Math.ceil(hedefAmpul / g.ampul));
  const dizi = g.elimdeki > 0 ? g.elimdeki : onerilen;
  const ampul = dizi * g.ampul;
  const isikBoy = dizi * g.diziBoy * 100;              // cm
  const sarmalBoy = isikBoy / katsay;                  // ağacın yüzeyinde izlenen yol

  const N = turBul(H, R, sarmalBoy);
  const isik = { dizi, onerilen, hedefAmpul, ampul, isikBoy, sarmalBoy, katsay };
  if (N === null) {
    // Işık tepeden tabana bir kez bile inemiyor: düz inince nereye kadar yeter?
    isik.yetersiz = true;
    isik.kapsama = sarmalBoy / egikBoy(H, R);
    isik.tur = 0;
  } else {
    isik.tur = N;
    isik.turAralik = H / N;                            // dikey
    isik.egikAralik = egikBoy(H, R) / N;               // yüzey üstünde
  }
  isik.ampulAralik = g.diziBoy * 100 / g.ampul;        // cm
  isik.yogun = !isik.yetersiz && isik.turAralik < 2;

  // Elektrik zincirleri: ışığı alttan (prize yakın) başlatıp yukarı sarıyorum.
  // Her zincir en fazla "uca" dizi; her zincirin fişi kendi başlangıç noktasından prize inmeli.
  const zincirSay = Math.ceil(dizi / g.uca);
  const T = isik.yetersiz ? 0 : spiralUzunluk(H, R, N);
  const zincirler = [];
  for (let z = 0; z < zincirSay; z++) {
    const ilk = z * g.uca, son = Math.min(dizi, ilk + g.uca);
    let yerden = 0;
    if (!isik.yetersiz) {
      const alttan = ilk * g.diziBoy * 100 / katsay;           // alttan yay uzunluğu
      const tepeden = Math.max(0, T - alttan);
      yerden = H - derinlikBul(H, R, N, tepeden);
    } else {
      yerden = Math.min(H, ilk * g.diziBoy * 100 / katsay * H / egikBoy(H, R));
    }
    const gereken = yerden / 100 + g.priz;                       // m
    zincirler.push({ diziler: [ilk + 1, son], yerden, gereken, uzatma: gereken - g.kablo > KABLO_PAY ? gereken - g.kablo : 0 });
  }

  // Elektrik
  const watt = dizi * g.watt;
  const kwh = watt * g.saat * g.gun / 1000;
  const elektrik = { watt, kwh, tutar: kwh * g.fiyat };

  // Sim
  const simCizgi = g.simTur > 0 ? spiralUzunluk(H, R, g.simTur) : 0;
  const simBoy = simCizgi * (g.simSark ? SARKMA : 1);
  const sim = { tur: g.simTur, boy: simBoy, paket: simBoy > 0 ? Math.ceil(simBoy / (g.simPaket * 100)) : 0 };

  // Süs
  const susSay = Math.round(H / 30 * SUS_YOGUNLUK[g.susYogunluk]);
  const susler = susNoktalari(susSay, H, R);
  const boySay = { buyuk: 0, orta: 0, kucuk: 0 };
  for (const s of susler) boySay[s.boy]++;

  return { g, H, R, egik: egikBoy(H, R), isik, zincirler, elektrik, sim, sus: { say: susSay, boySay, susler } };
}

/** Işığın verilen oranları bittiğinde (alttan sararken) yerden kaç cm yukarıda olunur. */
export function kontrolNoktalari(sonuc, oranlar = [0.25, 0.5, 0.75]) {
  const { H, R, isik } = sonuc;
  if (isik.yetersiz) return [];
  const T = spiralUzunluk(H, R, isik.tur);
  return oranlar.map(oran => ({ oran, yerden: H - derinlikBul(H, R, isik.tur, T * (1 - oran)) }));
}

/** Dizinin kablosu boyunca ampul aralığı; dallara girerken yüzeyde bu aralık kısalır. */
export const yuzeydeAmpulAralik = sonuc => sonuc.isik.ampulAralik / sonuc.isik.katsay;

/** Işık eşit dağılıyor mu: yüzeyde turlar arası ile ampuller arası mesafeyi karşılaştırır. */
export function dagilim(sonuc) {
  if (sonuc.isik.yetersiz) return null;
  const oran = sonuc.isik.egikAralik / yuzeydeAmpulAralik(sonuc);
  return { oran, tur: oran > 1.7 ? 'seyrekTur' : oran < 0.6 ? 'sikTur' : 'esit' };
}

/** En az kaç dizi tepeden tabana bir kez inmeye yeter. */
export function enAzDizi(sonuc) {
  return Math.ceil(sonuc.egik * sonuc.isik.katsay / (sonuc.g.diziBoy * 100));
}

/** Ampullerin yerleri: ışık boyunca eşit aralıklı. Çizim için en fazla "enFazla" nokta. */
export function ampulYerleri(sonuc, enFazla = 1500) {
  const { H, R, isik } = sonuc;
  if (isik.yetersiz) return [];
  const n = Math.min(isik.ampul, enFazla);
  const T = spiralUzunluk(H, R, isik.tur);
  const out = [];
  for (let i = 0; i < n; i++) out.push(sarmalNokta(H, R, isik.tur, T * (i + 0.5) / n));
  return out;
}

// ---------- Yazı ----------
export function sayi(x, ondalik = 0) {
  const v = Number(x.toFixed(ondalik)) || 0;          // "−0" yazmasın
  return v.toLocaleString('tr-TR', { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
}

export function uzunlukYaz(cm) {
  if (cm < 100) return `${sayi(cm)} cm`;
  const m = cm / 100;
  if (m >= 10) return `${sayi(m)} m`;
  return `${sayi(m, Math.round(m * 10) % 10 ? 1 : 0)} m`;     // "1,0 m" değil "1 m"
}
