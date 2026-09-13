/**
 * `/tr` — ana sayfanın Türkçe'ye sabitlenmiş takma adı. Düz "/" ziyaretçinin
 * kendi diline göre otomatik seçim yapmaya devam eder; yalnızca bu adres
 * her zaman Türkçe açılır (paylaşım kartı dahil).
 *
 * Ayrı bir dosya olmasının tek sebebi React Router'ın her route'a kendi
 * modül dosyasını istemesi; bileşen ve meta birebir `landing.tsx`'ten.
 * Dil zorlaması `app/root.tsx`'teki loader'da (`pathname === "/tr"`) yapılır.
 */
export { default, meta } from "./landing";
