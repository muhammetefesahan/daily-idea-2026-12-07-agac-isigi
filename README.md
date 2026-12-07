# 🎄 Ağaç Işığı

![Ağaç Işığı bilgisayarda](ekran.png)

![Ağaç Işığı telefonda](ekran-telefon.png)

Aklıma bu geldi: yılbaşı ağacını süslerken herkes aynı yerde takılır. Kaç dizi ışık almalı? Işığı kaç tur sarmalı ki üstte yığılıp altta bitmesin? Kaç fiş gerekir, kablo prize yetişir mi? Ben bunu hesaplayan bir araç yaptım. Ağacın boyunu ve en geniş yerini yazıyorum. Araç kaç dizi gerektiğini, ışığın kaç tur ve kaç santim arayla sarılacağını, sarılırken hangi yükseklikte olmam gerektiğini, ne kadar sim ve kaç süs alacağımı ve ışığın elektrik masrafını söylüyor. Yanında da ışıklı, dönen bir ağaç çiziyor.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor. Açılınca 180 cm boyunda, 110 cm genişliğinde örnek bir ağaç hazır geliyor.
2. **Ağaç** kartına ağacın boyunu ve en geniş yerini yazıyorum. Işık yoğunluğunu (az, normal, bol) ve ışığı nasıl saracağımı seçiyorum:
   - **Dallara girerek:** kabloyu her dalda gövdeye doğru sokup geri çıkarıyorum. Daha dolgun görünür ama ışık 1,5 kat harcanır.
   - **Sadece dış yüzeyden.**
3. **Işık dizisi** kartına paketin üstünde yazanları giriyorum: ampul sayısı, ışıklı uzunluk, en fazla kaç dizinin uç uca takılabildiği, bir dizinin gücü, fiş kablosunun uzunluğu. Ağaçtan prize olan uzaklığı da yazıyorum. Elimde zaten dizi varsa sayısını yazıyorum; boş bırakırsam araç öneriyi kullanıyor.
4. **Elektrik** kartına günde kaç saat ve kaç gün yakacağımı, faturamdaki birim fiyatı yazıyorum.
5. **Sim ve süs** kartında simi kaç tur saracağımı, paket uzunluğunu, sarkıtıp sarkıtmayacağımı ve ne kadar süs istediğimi seçiyorum.
6. Sağda sonuçlar çıkıyor:
   - **Işık:** kaç dizi, kaç tur, turlar arası, ampuller arası, kaç ayrı fiş. Işığın ağaca eşit dağılıp dağılmadığını da söylüyor.
   - **Nasıl sarayım?:** adım adım tarif. Işığın dörtte biri, yarısı ve dörtte üçü bittiğinde yerden kaç cm yukarıda olmam gerektiğini yazıyor. İkinci fişin nereden başladığını ve prize ne kadar kablo gerektiğini de söylüyor.
   - **Alışveriş listesi** ve **elektrik** masrafı.
7. Çizimde ışığın rengini seçebiliyorum, simi ve süsleri gizleyebiliyorum, dönmeyi durdurabiliyorum. Ayarlarım tarayıcıda saklanıyor; **Örnek ağaca dön** baştaki ağacı geri getiriyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
- `core.mjs` bütün hesabı yapıyor, `app.mjs` sadece ekranı ve çizimi yapıyor.
- **Ağaç bir koni:** tepesi sivri, tabanı en geniş yeri kadar.
- **Kaç ampul:** her 30 cm boy için 50, 100 ya da 150 ampul. Bunu dizideki ampul sayısına bölüp yukarı yuvarlıyorum.
- **Kaç tur:** ışık koninin yüzeyinde bir sarmal çiziyor. Tepeden h kadar aşağıda yarıçap R·h/H, açı 2π·N·h/H. Bu sarmalın uzunluğunun kapalı bir formülü var (karekök ve ters hiperbolik sinüsle). Elimdeki ışık uzunluğunu (dallara girerek sarıyorsam 1,5'e bölüyorum) tam tutturan tur sayısı N'yi ikiye bölme yöntemiyle buluyorum.
- **Kontrol yükseklikleri:** sarmalın belli bir uzunluğa denk gelen yüksekliğini yine ikiye bölmeyle buluyorum. Koninin altı geniş olduğu için ışığın yarısı ağacın alttaki yaklaşık %29'una gidiyor.
- **Eşit dağılım:** yüzeyde turlar arası mesafeyi, yüzeyde ampuller arası mesafeyle karşılaştırıyorum. İkisi yakınsa ışık eşit dağılıyor. Turlar çok seyrekse yatay ışık çizgileri, çok sıksa noktalı bir görüntü çıkıyor.
- **Fişler:** ışığı alttan sarıyorum. Her "uç uca en fazla" kadar diziden sonra yeni bir fiş başlıyor. O fişin başladığı yüksekliği hesaplayıp prize gereken kabloyu buluyorum. 10 cm'den küçük açıkları kabloyu gererek kapatılabilir sayıyorum.
- **Sim:** seçtiğim tur sayısında bir sarmal; sarkıtarak asıyorsam %30 pay ekliyorum.
- **Süsler:** her 30 cm için 6, 10 ya da 15 süs. Koninin yüzeyini açınca bir daire dilimi çıkıyor; tepeden s uzaklığa kadar alan s² ile büyüyor. Bu yüzden k'inci süsü tepeden S·√((k+½)/n) uzaklığa ve k × 137,5 derece yöne koyuyorum. Böylece süsler yüzeye eşit dağılıyor. Alt üçte birdekiler büyük, ortadakiler orta, üsttekiler küçük süs.
- **Elektrik:** dizi sayısı × güç × saat × gün → kWh, birim fiyatla çarpıyorum.
- **Çizim:** canvas üstünde ampulleri ışık boyunca eşit aralıklı diziyorum. Arkada kalanları soluk, öndekileri parlak çiziyorum. Tarayıcıda "az hareket" ayarı açıksa ağaç dönmüyor.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **23 kontrol** geçti.

- **Sarmal formülü:**
  - Kapalı formülü, sarmalı 200.000 küçük düz parçaya bölüp toplayarak kontrol ettim. Dört farklı ağaçta 1 mm içinde aynı.
  - Sıfır turda sarmal koninin eğik boyu çıkıyor (Pisagor).
  - Çok turda uzunluk, tur sayısı × ortalama çevre (π·R) ile binde 2 içinde aynı.
  - Alt yarıdaki sarmal üst yarıdakinin 3 katı uzun.
- **Ters çevirme:** tur bulma ve yükseklik bulma, uzunluk formülünü geri veriyor. Işığın yarısı alttaki %29'da (1 − √½), dörtte üçü ağacın tam ortasında bitiyor.
- **Örnek ağaç:** 180 cm ve normal yoğunluk için 600 ampul, 6 dizi, 23,1 tur, turlar arası 7,8 cm çıkıyor. Yuvarlamalar hep yukarı.
- **Uç durumlar:**
  - Işık tepeden tabana bile yetmiyorsa ağacın yüzde kaçına uzandığını ve en az kaç dizi gerektiğini söylüyor; çizimde ampul çizmiyor.
  - Turlar 2 cm'den sıklaşınca "ışık fazla" uyarısı çıkıyor.
  - Geçersiz girdiler varsayılana dönüyor, virgüllü sayılar okunuyor.
- **Fişler:** 6 dizi ve uç uca 3 için 2 fiş, 7 dizi için 3 fiş çıkıyor. İkinci fişin yüksekliği tam üç dizinin bittiği yer. Priz uzaktaysa uzatma doğru hesaplanıyor.
- **Süsler:** 600 süsü dört eşit alanlı şeride bölünce her şeride tam 150 düşüyor; ön ve arka yarı dengeli. 180 cm'lik ağaçta 60 süsün 33'ü büyük, büyüklerin hepsi küçüklerin altında.
- **Elektrik:** 6 dizi × 5 W × 6 saat × 30 gün = 5,4 kWh, 3 TL'den 16,20 TL.
- **Yazılar:** Türkçe sayı biçimi, "−0" yok, "1,0 m" yerine "1 m".

Ben uygulamayı tarayıcıda da açtım:

- Prize uzaklığı 3 m yapınca ilk adımda ve ikinci fişte "uzatma lazım" yazdığını, listeye "en az 2,1 m daha" uzatma kablosu geldiğini gördüm.
- 1 metrelik tek diziyle ağacın ancak %35'ine uzanılabildiğini gördüm.
- 60 cm'lik ağaca 10 dizi verince "ışık fazla" uyarısı çıktı.
- Boya harf yazınca kutu kırmızı oldu ve hesap varsayılanla devam etti.
- Dosyaya çift tıklar gibi `file://` adresiyle açıp ekran görüntüsü aldım; her şey çalışıyor.
- Telefon boyutunda (375 piksel) sayfa yana taşmıyor; önce çizim, sonra sonuç, sonra girdiler geliyor.

Denerken bulduklarım:

- **3 santimlik uzatma:** ilk hesapta ikinci fiş prize 1,53 m uzaktaydı, fiş kablosu 1,5 m'ydi; araç listeye uzatma kablosu yazıyordu. Bu kadar küçük bir açık kabloyu biraz gererek kapanır. 10 cm'den küçük açıklar için uzatma istemiyorum.
- **"1,0 m":** tek dizi 1 m olunca "1,0 m" yazıyordu; düzelttim.
- **İlk adımda uzatma yoktu:** priz uzaktayken uzatma uyarısı sadece ikinci fişte çıkıyordu; ilk adıma da ekledim.
- **Boş sütun:** bilgisayarda çizimin altında büyük bir boşluk kalıyordu. Alışveriş listesini çizimin altına taşıdım.

Benim sınırlarım var:

- Ağacı düzgün bir koni sayıyorum; gerçek ağaçların katları, boşlukları ve eğrilikleri var.
- "Dallara girerek" sarmanın 1,5 kat ışık harcaması kaba bir tahmin; dalların sıklığına göre değişir.
- "Her 30 cm'ye 100 ampul" yaygın bir pratik kural; ölçülmüş bir standart değil.
- Birim elektrik fiyatı örnek; kendi faturandaki fiyatı yazmak gerekir.
- Kaç dizinin uç uca takılabileceği paketin üstündeki sayıdır; araç bunu bilemez, sadece verdiğim sayıya uyar.

## Ben bunları nereden öğrendim?

- Koni üstünde sarmalın uzunluğu: yay uzunluğu integrali ve ∫√(a + b·x²) dx'in kapalı biçimi, analiz ders kitaplarının integral tabloları.
- Koni yan yüzeyinin açılımı ve alanın s² ile büyümesi: geometri ders kitaplarının koni bölümü.
- Noktaları altın açıyla (≈ 137,5°) dizerek yüzeye eşit dağıtma: ayçiçeği tohumlarının dizilişini anlatan H. Vogel'in 1979 tarihli makalesi, *A better way to construct the sunflower head*, Mathematical Biosciences.
- "Ağacın her 30 cm'sine (1 ayak) yaklaşık 100 mini ampul" kuralı: ev süsleme rehberlerinde sık geçen bir pratik kural.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 7 Aralık 2026 saat 09.50 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada bir konserin etiketi vardı. İki-üç saat önceki listelerin alt sıralarında Japonca "Noel ağacı günü" etiketi vardı; Japonya'da 7 Aralık böyle anılıyor. Ben fikrimi buradan aldım. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 12 repo arasında ilk sıradaki repo "bugün 1.170 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 10.01'de denedim; Reddit isteğimi "Blocked" sayfasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
