import assert from 'node:assert/strict';
import {
  hesapla, duzelt, spiralUzunluk, kismiUzunluk, egikBoy, turBul, derinlikBul, sarmalNokta,
  susNoktalari, ampulYerleri, sayi, uzunlukYaz, VARSAYILAN,
  kontrolNoktalari, yuzeydeAmpulAralik, dagilim, enAzDizi,
} from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const yakin = (a, b, tol, ad = '') => assert.ok(Math.abs(a - b) <= tol, `${ad} ${a} ≉ ${b} (±${tol})`);

// Sarmalı küçük düz parçalarla toplayan kaba ölçüm: kapalı formülü buna karşı sınıyorum.
function parcaliUzunluk(H, R, N, adim = 200000) {
  let L = 0, onceki = { x: 0, y: 0, z: 0 };
  for (let i = 1; i <= adim; i++) {
    const h = H * i / adim, r = R * h / H, a = 2 * Math.PI * N * h / H;
    const p = { x: r * Math.cos(a), y: r * Math.sin(a), z: h };
    L += Math.hypot(p.x - onceki.x, p.y - onceki.y, p.z - onceki.z);
    onceki = p;
  }
  return L;
}

// ---------- Sarmal geometrisi ----------
kontrol('Kapalı formül, parça parça toplanan uzunlukla 1 mm içinde aynı', () => {
  for (const [H, R, N] of [[180, 55, 23], [60, 20, 3], [300, 80, 40], [120, 70, 0.5]]) {
    yakin(spiralUzunluk(H, R, N), parcaliUzunluk(H, R, N), 0.1, `${H} ${R} ${N}`);
  }
});
kontrol('Sıfır turda sarmal, koninin eğik boyu (Pisagor)', () => {
  yakin(spiralUzunluk(180, 55, 0), Math.hypot(180, 55), 1e-9);
  yakin(egikBoy(40, 30), 50, 1e-12);
});
kontrol('Çok turda uzunluk ≈ tur × ortalama çevre (π·R)', () => {
  const N = 400, L = spiralUzunluk(180, 55, N);
  yakin(L / (N * Math.PI * 55), 1, 0.002);
});
kontrol('Silindire yakın değil, koniye özgü: alt yarı üst yarıdan 3 kat uzun', () => {
  // r doğrusal büyüdüğü için alt yarıdaki turlar (ortalama r = 3R/4) üsttekilerden (R/4) 3 kat uzun
  const H = 200, R = 60, N = 300;
  const ust = kismiUzunluk(H, R, N, H / 2), alt = spiralUzunluk(H, R, N) - ust;
  yakin(alt / ust, 3, 0.01);
});
kontrol('Tur bulma ve derinlik bulma, uzunluk formülünün tersi', () => {
  const H = 180, R = 55;
  for (const L of [400, 1000, 4000, 25000]) yakin(spiralUzunluk(H, R, turBul(H, R, L)), L, 1e-6);
  const N = 12, T = spiralUzunluk(H, R, N);
  for (const h of [0, 10, 90, 179.5, 180]) yakin(derinlikBul(H, R, N, kismiUzunluk(H, R, N, h)), h, 1e-7);
  assert.equal(derinlikBul(H, R, N, T + 50), H);
  assert.equal(turBul(H, R, 150), null, 'eğik boydan kısa ışık sarılamaz');
});
kontrol('Sarmal noktası koninin yüzeyinde: r/h = R/H', () => {
  const H = 180, R = 55, N = 7;
  for (const L of [100, 900, 1500]) {
    const p = sarmalNokta(H, R, N, L);
    yakin(p.r / p.h, R / H, 1e-12);
    yakin(p.aci, 2 * Math.PI * N * p.h / H, 1e-12);
  }
});

// ---------- Işık hesabı ----------
kontrol('Örnek ağaç: 180 cm, 110 cm, normal yoğunluk → 600 ampul, 6 dizi', () => {
  const r = hesapla({});
  assert.equal(r.isik.hedefAmpul, 600);
  assert.equal(r.isik.dizi, 6);
  assert.equal(r.isik.isikBoy, 6000);
  yakin(r.isik.sarmalBoy, 4000, 1e-9);         // dallara girerek ×1,5
  yakin(spiralUzunluk(180, 55, r.isik.tur), 4000, 1e-6);
  yakin(r.isik.turAralik * r.isik.tur, 180, 1e-9);
  assert.equal(r.isik.ampulAralik, 10);
});
kontrol('Yoğunluk ve dizi boyu: yuvarlama hep yukarı', () => {
  assert.equal(hesapla({ yogunluk: 'az' }).isik.dizi, 3);
  assert.equal(hesapla({ yogunluk: 'bol' }).isik.dizi, 9);
  assert.equal(hesapla({ boy: 200 }).isik.hedefAmpul, 667);       // 200/30·100 = 666,7
  assert.equal(hesapla({ boy: 200 }).isik.dizi, 7);
  assert.equal(hesapla({ boy: 200, ampul: 50 }).isik.dizi, 14);
});
kontrol('Elimdeki dizi sayısı öneriyi ezer; dış yüzeyde aynı ışık daha çok tur yapar', () => {
  const r = hesapla({ elimdeki: 2 });
  assert.equal(r.isik.dizi, 2);
  assert.equal(r.isik.onerilen, 6);
  assert.ok(hesapla({ sarma: 'dis' }).isik.tur > hesapla({ sarma: 'derin' }).isik.tur);
});
kontrol('Çok az ışık: tepeden tabana bile yetmiyor, kapsama oranı doğru', () => {
  const r = hesapla({ boy: 300, taban: 150, elimdeki: 1, diziBoy: 2, sarma: 'derin' });
  assert.equal(r.isik.yetersiz, true);
  yakin(r.isik.kapsama, (200 / 1.5) / Math.hypot(300, 75), 1e-12);
  assert.deepEqual(ampulYerleri(r), []);
});
kontrol('Fazla ışık: turlar 2 cm\'den sıklaşınca uyarı', () => {
  assert.equal(hesapla({ boy: 60, taban: 30, elimdeki: 10, sarma: 'dis' }).isik.yogun, true);
  assert.equal(hesapla({}).isik.yogun, false);
});

kontrol('Koni: ışığın yarısı alttaki ~%29\'luk kısma gider', () => {
  // Çok turda uzunluk yüzey alanı gibi büyür; alttan y oranına kadar alan 1 − (1 − y)². Yarısı: y = 1 − √½
  const r = hesapla({ boy: 200, taban: 120, elimdeki: 40, sarma: 'dis' });
  const [ceyrek, yari, ucCeyrek] = kontrolNoktalari(r);
  yakin(yari.yerden / 200, 1 - Math.SQRT1_2, 0.005);
  yakin(ceyrek.yerden / 200, 1 - Math.sqrt(0.75), 0.005);
  yakin(ucCeyrek.yerden / 200, 0.5, 0.005);
  assert.deepEqual(kontrolNoktalari(hesapla({ elimdeki: 1, diziBoy: 1 })), []);
});
kontrol('Dağılım: örnekte turlar ve ampuller yüzeyde yaklaşık eşit aralıklı', () => {
  const r = hesapla({});
  yakin(yuzeydeAmpulAralik(r), 10 / 1.5, 1e-12);
  assert.equal(dagilim(r).tur, 'esit');
  assert.equal(dagilim(hesapla({ yogunluk: 'az', sarma: 'derin', ampul: 300 })).tur, 'seyrekTur');
  assert.equal(dagilim(hesapla({ ampul: 20, sarma: 'dis' })).tur, 'sikTur');
  assert.equal(dagilim(hesapla({ elimdeki: 1, diziBoy: 1 })), null);
});
kontrol('En az dizi: tepeden tabana düz inmeye yetecek kadar', () => {
  const r = hesapla({ boy: 300, taban: 150, elimdeki: 1, diziBoy: 2, sarma: 'derin' });
  const n = enAzDizi(r);
  assert.equal(n, Math.ceil(Math.hypot(300, 75) * 1.5 / 200));
  assert.equal(hesapla({ boy: 300, taban: 150, elimdeki: n, diziBoy: 2, sarma: 'derin' }).isik.yetersiz, undefined);
  assert.equal(hesapla({ boy: 300, taban: 150, elimdeki: n - 1, diziBoy: 2, sarma: 'derin' }).isik.yetersiz, true);
});

// ---------- Zincirler ----------
kontrol('Zincirler: 6 dizi, uç uca en fazla 3 → 2 fiş; ilki yerde, ikincisi yukarıda', () => {
  const r = hesapla({});
  assert.equal(r.zincirler.length, 2);
  assert.deepEqual(r.zincirler.map(z => z.diziler), [[1, 3], [4, 6]]);
  assert.equal(r.zincirler[0].yerden, 0);
  // İkinci zincir, alttan 3 dizinin (3000 cm ÷ 1,5 = 2000 cm) bittiği yerde başlar
  const z = r.zincirler[1];
  const T = spiralUzunluk(r.H, r.R, r.isik.tur);
  yakin(kismiUzunluk(r.H, r.R, r.isik.tur, r.H - z.yerden), T - 2000, 1e-6);
  yakin(z.gereken, z.yerden / 100 + 1, 1e-12);
  assert.ok(z.gereken > 1.5 && z.gereken - 1.5 < 0.1, 'örnekte birkaç cm açık var');
  assert.equal(z.uzatma, 0, '10 cm altındaki açık için uzatma istemiyorum');
  const uzak = hesapla({ priz: 3 }).zincirler;
  yakin(uzak[0].uzatma, 1.5, 1e-12);
  yakin(uzak[1].uzatma, uzak[1].yerden / 100 + 3 - 1.5, 1e-12);
});
kontrol('Zincir sayısı: 7 dizi ve uç uca 3 → 3 fiş, sonuncusu tek dizi; yükseklikler artıyor', () => {
  const r = hesapla({ elimdeki: 7 });
  assert.deepEqual(r.zincirler.map(z => z.diziler), [[1, 3], [4, 6], [7, 7]]);
  for (let i = 1; i < r.zincirler.length; i++) assert.ok(r.zincirler[i].yerden > r.zincirler[i - 1].yerden);
  assert.equal(hesapla({ uca: 1 }).zincirler.length, 6);
});

// ---------- Elektrik, sim, süs ----------
kontrol('Elektrik: 6 dizi × 5 W × 6 saat × 30 gün = 5,4 kWh; 3 TL\'den 16,2 TL', () => {
  const e = hesapla({}).elektrik;
  assert.equal(e.watt, 30);
  yakin(e.kwh, 5.4, 1e-12);
  yakin(e.tutar, 16.2, 1e-9);
});
kontrol('Sim: 6 tur sarmal × 1,3 sarkma; paket sayısı yukarı yuvarlanır; 0 tur → hiç', () => {
  const s = hesapla({}).sim;
  yakin(s.boy, spiralUzunluk(180, 55, 6) * 1.3, 1e-9);
  assert.equal(s.paket, Math.ceil(s.boy / 300));
  yakin(hesapla({ simSark: false }).sim.boy * 1.3, s.boy, 1e-9);
  assert.deepEqual(hesapla({ simTur: 0 }).sim, { tur: 0, boy: 0, paket: 0 });
});
kontrol('Süsler yüzeye eşit dağılıyor: her yüzey şeridinde alanıyla orantılı süs', () => {
  const H = 180, R = 55, n = 600, S = Math.hypot(H, R);
  const ss = susNoktalari(n, H, R);
  // Tepeden s uzaklığa kadar yüzey alanı s² ile orantılı: 4 eşit alanlı şeride bölüp say
  for (let k = 0; k < 4; k++) {
    const a = S * Math.sqrt(k / 4), b = S * Math.sqrt((k + 1) / 4);
    assert.equal(ss.filter(p => p.s >= a && p.s < b).length, n / 4);
  }
  // Aynı şeritteki süsler bir yana yığılmıyor: ön yarı ile arka yarı dengeli
  const on = ss.filter(p => Math.sin(p.aci) > 0).length;
  assert.ok(Math.abs(on - n / 2) < n * 0.03, `ön ${on}`);
});
kontrol('Süs sayısı ve boyları: 180 cm normal → 60 süs; büyükler altta', () => {
  const s = hesapla({}).sus;
  assert.equal(s.say, 60);
  assert.equal(s.boySay.buyuk + s.boySay.orta + s.boySay.kucuk, 60);
  // Alt üçte birlik eğik boy, yüzeyin 1 − (2/3)² = %55,6'sı
  assert.ok(Math.abs(s.boySay.buyuk - 60 * 5 / 9) <= 1);
  const enAlttakiKucuk = Math.max(...s.susler.filter(p => p.boy === 'kucuk').map(p => p.h));
  const enUsttekiBuyuk = Math.min(...s.susler.filter(p => p.boy === 'buyuk').map(p => p.h));
  assert.ok(enAlttakiKucuk < enUsttekiBuyuk);
});

// ---------- Girdi ve yazı ----------
kontrol('Geçersiz girdiler varsayılana dönüyor; virgüllü sayı okunuyor', () => {
  const g = duzelt({ boy: 'abc', taban: -5, yogunluk: 'cokcok', ampul: '2,5', diziBoy: '7,5', simSark: 'evet' });
  assert.equal(g.boy, VARSAYILAN.boy);
  assert.equal(g.taban, VARSAYILAN.taban);
  assert.equal(g.yogunluk, 'normal');
  assert.equal(g.ampul, VARSAYILAN.ampul);       // 2,5 < 10 → geçersiz
  assert.equal(g.diziBoy, 7.5);
  assert.equal(g.simSark, true);
  assert.deepEqual(duzelt(undefined), duzelt({}));
});
kontrol('Ampul yerleri: sayısı sınırlı, hepsi koni yüzeyinde, tepeden tabana sıralı', () => {
  const r = hesapla({});
  const a = ampulYerleri(r);
  assert.equal(a.length, 600);
  assert.equal(ampulYerleri(r, 100).length, 100);
  for (let i = 1; i < a.length; i++) assert.ok(a[i].h > a[i - 1].h);
  for (const p of a) yakin(p.r, r.R * p.h / r.H, 1e-9);
});
kontrol('Sayı ve uzunluk yazıları Türkçe; "−0" yok', () => {
  assert.equal(sayi(16.2, 2), '16,20');
  assert.equal(sayi(-0.001, 1), '0,0');
  assert.equal(sayi(1234.5, 0), '1.235');
  assert.equal(uzunlukYaz(57), '57 cm');
  assert.equal(uzunlukYaz(1387.6), '14 m');
  assert.equal(uzunlukYaz(250), '2,5 m');
  assert.equal(uzunlukYaz(100), '1 m');
  assert.equal(uzunlukYaz(998), '10 m');
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
