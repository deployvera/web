# DeployVera / Nova kimlik dosyaları

Marka: yakın siyah `#06080B`, yüzey `#0E1217`, beyaz metin `#F2F5F7`, lime eylem rengi `#C6F35C` (üzerinde koyu `#0C1305`) ve ikincil mavi `#4D9BFF` (açık zeminde `#1A5FC0`). Jeton ve kurallar: `docs/NOVA_THEME.md`.

İşaret (yaprak/katlanan yüzey glifi) değişmedi; yalnızca renkleri Nova'ya taşındı.

Dosyalar:
- `mark-tile.svg`: uygulama ikonu / favicon karesi (lime yuvarlatılmış kare, koyu `#0C1305` glif). Kanonik kaynak `public/favicon.svg`; iki dosya aynı tutulur.
- `mark.svg`: karesiz glif, açık zeminlerde koyu `#0A0F15`.
- `mark-white.svg`: karesiz glif, koyu zeminlerde beyaz `#F2F5F7`.
- `wordmark-dark.svg` / `wordmark-light.svg`: açık / koyu zemin için yatay kilitler (glif + `DeployVera`). Yazı canlı metindir; baskı öncesinde fontlar kontura çevrilmelidir.
- `folio-<hash>/`: `npm run brand:icons` çıktısı (SVG, ICO, PNG, maskable PNG). Klasör adı `public/favicon.svg` içeriğinin hash'idir; ikon değiştiğinde yeni ad alır ve `app/components/brand-assets.ts` güncellenir.

Kullanım: işaretin çevresinde genişliğinin en az %20'si boşluk bırakılır. Dijital işaret en az 20px; favicon 16px'te ayrıca kontrol edilir. Logo çevrilmez, esnetilmez, efektle okunur hale getirilmeye çalışılmaz. Açık zeminde lime metin kullanılmaz; lime yalnızca dolgu (ve koyu zeminde vurgu) olarak kullanılır. Arayüzdeki başarı/uyarı/hata renkleri ayrı kalır.
