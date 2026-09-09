/**
 * Sözleşme ve politika metinleri.
 *
 * DİKKAT: Buradaki metinler yaygın uygulamalara dayanan ÖRNEK ŞABLONLARDIR,
 * hukuki görüş değildir. Yayına almadan önce şirket bilgilerini doldurun ve
 * metinleri hukuk danışmanınıza inceletin.
 */

export const COMPANY = {
  brand: "DeployVera",
  mersis: "Kuruluş ve vergi tescil süreci devam etmektedir",
  taxNumber: "Kuruluş ve vergi tescil süreci devam etmektedir",
  kepAddress: "Kuruluş süreci tamamlandıktan sonra yayımlanacaktır",
  registrationStatus: "İşletmenin kuruluş ve vergi tescil süreci devam etmektedir.",
};

import type { Localized } from "../i18n/config";


export type LegalSection = {
  heading: string;
  body?: string[];
  list?: string[];
};

export type LegalDocument = {
  slug: string;
  title: Localized;
  /** Menülerde kullanılan kısa ad. */
  short: Localized;
  summary: Localized;
  updated: string;
  /**
   */
  sections: LegalSection[];
};

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "terms-of-service",
    summary: L(
      "Hizmetlerin kullanımına ilişkin tarafların hak ve yükümlülüklerini düzenler.",
      "Sets out the rights and obligations of both parties when using our services.",
    ),
    sections: [
      {
        heading: "1. Taraflar ve Konu",
        body: [
          `İşbu sözleşme, bir tarafta ${COMPANY.legalName} ("${COMPANY.brand}", "Hizmet Sağlayıcı") ile diğer tarafta hizmetlerden yararlanan gerçek veya tüzel kişi ("Müşteri") arasında elektronik ortamda kurulmuştur.`,
          "Sözleşmenin konusu; barındırma (hosting), sunucu, alan adı ve bunlara bağlı yan hizmetlerin sunulmasına ilişkin koşulların belirlenmesidir.",
        ],
      },
      {
        heading: "2. Hizmetin Kapsamı",
        body: [
          "Hizmet Sağlayıcı, seçilen pakette tanımlanan kaynakları (disk, trafik, işlemci, bellek) Müşteri'nin kullanımına sunar.",
          "Paket içerikleri ve teknik sınırlar, sipariş anında web sitesinde yayımlanan tanımlara göre belirlenir. Hizmet Sağlayıcı, hizmet kalitesini artırmak amacıyla altyapıda değişiklik yapma hakkını saklı tutar.",
        ],
      },
      {
        heading: "3. Müşterinin Yükümlülükleri",
        list: [
          "Hesap bilgilerinin gizliliğini korumak ve yetkisiz erişimleri derhal bildirmek.",
          "Yürürlükteki mevzuata, üçüncü kişilerin haklarına ve Kabul Edilebilir Kullanım Politikası'na uygun davranmak.",
          "Barındırdığı içerikten, uygulama ve eklentilerinin güvenliğinden bizzat sorumlu olmak.",
          "Kayıt sırasında verdiği bilgilerin doğru ve güncel olmasını sağlamak.",
        ],
      },
      {
        heading: "4. Ücretlendirme ve Yenileme",
        body: [
          "Hizmet bedelleri, sipariş sırasında belirtilen dönem (aylık/yıllık) için peşin tahsil edilir.",
          "Yenileme bedelleri, yenileme tarihinde geçerli olan liste fiyatları üzerinden uygulanır. Ödemenin yapılmaması hâlinde hizmet askıya alınabilir.",
        ],
      },
      {
        heading: "5. Askıya Alma ve Fesih",
        body: [
          "Mevzuata aykırı içerik, sistem güvenliğini tehdit eden kullanım veya ödeme yükümlülüğünün yerine getirilmemesi hâlinde hizmet askıya alınabilir veya sözleşme feshedilebilir.",
          "Müşteri, dilediği zaman panel üzerinden hizmetini iptal edebilir. İade koşulları için İptal ve İade Koşulları belgesine bakınız.",
        ],
      },
      {
        heading: "6. Sorumluluğun Sınırı",
        body: [
          "Hizmet Sağlayıcı'nın sorumluluğu, ilgili hizmet için son bir (1) dönemde ödenen bedelle sınırlıdır.",
          "Dolaylı zararlar, kâr kaybı ve veri kaybından doğan talepler kapsam dışındadır. Müşteri kendi yedeklerini almakla yükümlüdür.",
        ],
      },
      {
        heading: "7. Uyuşmazlıkların Çözümü",
        body: [
          "Tüketici işlemlerine ilişkin zorunlu yetki kuralları saklı kalmak üzere Türk hukuku uygulanır; uyuşmazlıklarda Antalya Mahkemeleri ve İcra Daireleri yetkilidir.",
        ],
      },
    ],
  },
  {
    slug: "privacy-policy",
    summary: L(
      "Hangi verileri, hangi amaçla topladığımızı ve nasıl koruduğumuzu açıklar.",
      "Explains what data we collect, why, and how we protect it.",
    ),
    sections: [
      {
        heading: "1. Toplanan Veriler",
        list: [
        ],
      },
      {
        heading: "2. İşleme Amaçları",
        body: [
        ],
      },
      {
        heading: "3. Saklama Süresi",
        body: [
        ],
      },
      {
        heading: "4. Üçüncü Taraflarla Paylaşım",
        body: [
        ],
      },
      {
        heading: "5. Güvenlik Önlemleri",
        body: [
        ],
      },
      {
        heading: "6. İletişim",
        body: [`Gizlilikle ilgili sorularınız için ${COMPANY.email} adresine yazabilirsiniz.`],
      },
    ],
  },
  {
    slug: "kvkk-notice",
    summary: L(
      "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu aydınlatma metni.",
      "Data controller notice under Turkish Personal Data Protection Law No. 6698.",
    ),
    sections: [
      {
        heading: "1. Veri Sorumlusu",
        body: [
          `Veri sorumlusu sıfatıyla ${COMPANY.legalName} (MERSİS: ${COMPANY.mersis}), adresi: ${COMPANY.address}.`,
        ],
      },
      {
        list: [
          "Ticari elektronik ileti gönderimi için açık rıza (m.5/1).",
          "Reklam performansının ölçülmesi ve davranışsal analiz için açık rıza (m.5/1).",
        ],
      },
      {
        body: [
          "Açık rızanız bulunması hâlinde, site içindeki gezinme hareketleriniz reklam çalışmalarımızın sonuçlarını ölçmek ve size daha ilgili içerik sunmak amacıyla analiz edilebilir.",
          "Bu analiz sonucunda hakkınızda hukuki sonuç doğuran veya sizi önemli ölçüde etkileyen otomatik bir karar alınmaz; hizmet, fiyat ve destek koşullarınız bu analizden etkilenmez.",
          "Rızanızı dilediğiniz an geri alabilirsiniz. Geri alma, o ana kadar yapılmış işlemenin hukuka uygunluğunu etkilemez ancak sonrasında ölçümleme durdurulur.",
        ],
      },
      {
        body: [
          "Sunucu lokasyonu olarak yurt dışı seçilmesi hâlinde veriler, KVKK m.9 kapsamında ve gerekli güvenlik tedbirleri alınarak ilgili ülkeye aktarılabilir.",
        ],
      },
      {
        list: [
          "Kişisel verisinin işlenip işlenmediğini öğrenme.",
          "İşlenmişse buna ilişkin bilgi talep etme.",
          "Eksik veya yanlış işlenmişse düzeltilmesini isteme.",
          "Silinmesini veya yok edilmesini isteme.",
          "İşlemenin münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhe bir sonuç doğmasına itiraz etme.",
          "Kanuna aykırı işleme nedeniyle zarara uğraması hâlinde zararın giderilmesini talep etme.",
        ],
      },
      {
        body: [
          `Taleplerinizi ${COMPANY.email} adresine veya ${COMPANY.kepAddress} KEP adresine iletebilirsiniz. Başvurular en geç otuz (30) gün içinde sonuçlandırılır.`,
        ],
      },
    ],
  },
  {
    slug: "distance-sales-agreement",
    summary: L(
      "Elektronik ortamda kurulan satış ilişkisinin 6502 sayılı Kanun kapsamındaki koşulları.",
      "Terms of the sale concluded electronically under Turkish Law No. 6502.",
    ),
    updated: "1 Eylül 2026",
    sections: [
      {
        heading: "1. Satıcı Bilgileri",
        list: [
          `Ünvan: ${COMPANY.legalName}`,
          `Adres: ${COMPANY.address}`,
          `Vergi Dairesi / No: ${COMPANY.taxOffice} / ${COMPANY.taxNumber}`,
          `E-posta: ${COMPANY.email} — Telefon: ${COMPANY.phone}`,
        ],
      },
      {
        heading: "2. Sözleşme Konusu Hizmet",
        body: [
          "Sipariş özetinde belirtilen barındırma, sunucu ve alan adı hizmetleri sözleşmenin konusunu oluşturur. Hizmet bedeli, vergiler dâhil olarak sipariş sayfasında gösterilir.",
        ],
      },
      {
        heading: "3. Cayma Hakkı",
        body: [
          "Mesafeli Sözleşmeler Yönetmeliği m.15/1-ğ uyarınca, elektronik ortamda anında ifa edilen hizmetlerde cayma hakkı bulunmamaktadır.",
        ],
      },
      {
        heading: "4. İfa Süresi",
        body: [
          "Ödemenin onaylanmasının ardından hizmet, kural olarak birkaç dakika içinde otomatik olarak kurulur ve erişim bilgileri e-posta ile iletilir.",
        ],
      },
      {
        heading: "5. Uyuşmazlık",
        body: [
          "Tüketici, Ticaret Bakanlığı'nca ilan edilen parasal sınırlar dâhilinde Tüketici Hakem Heyetlerine veya Tüketici Mahkemelerine başvurabilir.",
        ],
      },
    ],
  },
  {
    slug: "refund-policy",
    summary: L(
      "Hizmet iptali, para iadesi ve istisnaların kapsamı.",
      "Service cancellation, refunds and the exclusions that apply.",
    ),
    sections: [
      {
        body: [
        ],
      },
      {
        list: [
          "Alan adı tescil ve yenileme bedelleri.",
          "SSL sertifikaları ve üçüncü taraf lisansları (cPanel, LiteSpeed, yazılım lisansları).",
          "Kurulum ve taşıma gibi tek seferlik hizmet bedelleri.",
          "Kullanım politikası ihlali nedeniyle kapatılan hesaplar.",
        ],
      },
      {
        body: [
          "İade talepleri müşteri paneli üzerinden destek talebi açılarak iletilir. Onaylanan iadeler, ödemenin yapıldığı yönteme 3-10 iş günü içinde aktarılır.",
        ],
      },
      {
        body: [
        ],
      },
    ],
  },
  {
    slug: "cookie-policy",
    summary: L(
      "Sitede kullanılan çerez türleri ve tercihlerinizi nasıl yöneteceğiniz.",
      "The cookie types we use and how to manage your preferences.",
    ),
    sections: [
      {
        heading: "1. Çerez Nedir?",
        body: [
          "Çerezler, ziyaret ettiğiniz siteler tarafından cihazınıza kaydedilen küçük metin dosyalarıdır. Oturumun sürdürülmesi ve tercihlerin hatırlanması için kullanılır.",
        ],
      },
      {
        heading: "2. Kullanılan Çerez Türleri",
        list: [
      },
      {
        body: [
        ],
      },
      {
        body: [
        ],
      },
      {
        body: [
        ],
      },
    ],
  },
  {
    slug: "sla",
    summary: L(
    ),
    updated: "1 Eylül 2026",
    sections: [
      {
        body: [
        ],
      },
      {
        ],
      },
      {
        heading: "3. Kapsam Dışı Durumlar",
        list: [
          "Önceden duyurulan planlı bakım pencereleri.",
          "Müşteri uygulamasından veya hatalı yapılandırmadan kaynaklanan kesintiler.",
          "Mücbir sebepler ve müşteriye yönelik hacimsel saldırılar.",
        ],
      },
      {
        body: [
        ],
      },
    ],
  },
  {
    slug: "acceptable-use",
    summary: L(
      "Paylaşımlı altyapıda yasak olan kullanım biçimleri ve kaynak sınırları.",
      "Prohibited uses and resource limits on our shared infrastructure.",
    ),
    sections: [
      {
        heading: "1. Yasaklı İçerik ve Faaliyetler",
        list: [
          "Telif hakkı ihlali oluşturan veya yasa dışı içerik barındırmak.",
          "İstenmeyen toplu e-posta (spam) göndermek.",
          "Zararlı yazılım, oltalama (phishing) sayfası veya komuta-kontrol altyapısı barındırmak.",
          "Üçüncü sistemlere yönelik izinsiz tarama veya saldırı gerçekleştirmek.",
          "Kripto para madenciliği ve benzeri sürekli yoğun işlemci kullanımı.",
        ],
      },
      {
        heading: "2. Kaynak Kullanımı",
        body: [
          "Paylaşımlı paketlerde adil kullanım esastır. Diğer müşterileri etkileyen sürekli yüksek kaynak tüketiminde önce bilgilendirme yapılır, gerekirse hizmet sınırlandırılır.",
        ],
      },
      {
        heading: "3. İhlal Bildirimi",
        body: [
          `İhlalleri ${COMPANY.email} adresine bildirebilirsiniz. Bildirimler en geç 24 saat içinde incelenir.`,
        ],
      },
    ],
  },
];

export function findLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);
}
