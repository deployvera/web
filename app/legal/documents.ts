/**
 * Sözleşme ve politika metinleri.
 *
 * DİKKAT: Buradaki metinler yaygın uygulamalara dayanan ÖRNEK ŞABLONLARDIR,
 * hukuki görüş değildir. Yayına almadan önce şirket bilgilerini doldurun ve
 * metinleri hukuk danışmanınıza inceletin.
 */

export const COMPANY = {
  legalName: "Yusuf Celal Çelik Bilişim ve İnternet Hizmetleri",
  brand: "DeployVera",
  address: "Yıldırım Kule, Cevizlidere Mahallesi, Mevlana Bulvarı No: 109/3, Çankaya/Ankara, Türkiye",
  mersis: "Kuruluş ve vergi tescil süreci devam etmektedir",
  taxOffice: "Başkent Vergi Dairesi",
  taxNumber: "Kuruluş ve vergi tescil süreci devam etmektedir",
  email: "support@deployvera.com",
  phone: "+1 (218) 702-1069",
  kepAddress: "Kuruluş süreci tamamlandıktan sonra yayımlanacaktır",
  registrationStatus: "İşletmenin kuruluş ve vergi tescil süreci devam etmektedir.",
};

import type { Localized } from "../i18n/config";

/** Beş dilde başlık ve özet. */
const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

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
   * Türkçe asıl metin ve kabul kayıtlarının kaynağı. Tam gövde çevirileri
   * translations/ içinde tutulur; böylece ortak footer çevirileri yüklemez.
   */
  sections: LegalSection[];
};

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "terms-of-service",
    title: L("Kullanıcı Sözleşmesi", "Terms of Service", "用户协议", "Bedingungen für die Erbringung von Dienstleistungen", "Conditions d'utilisation"),
    short: L("Kullanıcı Sözleşmesi", "Terms of Service", "用户协议", "Bedingungen für die Erbringung von Dienstleistungen", "Conditions d'utilisation"),
    summary: L(
      "Hizmetlerin kullanımına ilişkin tarafların hak ve yükümlülüklerini düzenler.",
      "Sets out the rights and obligations of both parties when using our services.",
      "规定双方在使用服务时的权利与义务。", "Legt die Rechte und Pflichten beider Parteien bei der Nutzung unserer Dienste fest.", "Énonce les droits et obligations des deux parties lorsqu'elles utilisent nos services.",
    ),
    updated: "15 Eylül 2026",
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
          "Ücretli sipariş öncesinde, uygulanabilir faturalama ve hesap güvenliği kontrolleri için istenen müşteri, iletişim, adres ve kimlik/vergi bilgilerini doğru ve güncel olarak sağlamak.",
        ],
      },
      {
        heading: "4. Ücretlendirme ve Yenileme",
        body: [
          "Hizmet bedelleri, sipariş sırasında belirtilen dönem (aylık/yıllık) için peşin tahsil edilir.",
          "Yenileme bedelleri, yenileme tarihinde geçerli olan liste fiyatları üzerinden uygulanır. Ödemenin yapılmaması hâlinde hizmet askıya alınabilir.",
          "Ücretsiz deneme başlatılırken T.C. kimlik numarası veya ödeme bilgisi zorunlu değildir. Ücretli siparişlerde müşteri türüne ve uygulanabilir vergi/fatura kurallarına göre T.C. kimlik numarası, vergi kimlik numarası ya da yabancı kimlik/pasaport bilgisi istenebilir.",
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
    title: L("Gizlilik Politikası", "Privacy Policy", "隐私政策", "Datenschutzerklärung", "Politique de confidentialité"),
    short: L("Gizlilik Politikası", "Privacy Policy", "隐私政策", "Datenschutzerklärung", "Politique de confidentialité"),
    summary: L(
      "Hangi verileri, hangi amaçla topladığımızı ve nasıl koruduğumuzu açıklar.",
      "Explains what data we collect, why, and how we protect it.",
      "说明我们收集哪些数据、用途以及如何保护。", "Erklärt, welche Daten wir erheben, warum und wie wir sie schützen.", "Explique les données que nous recueillons, pourquoi et comment nous les protégeons.",
    ),
    updated: "22 Kasım 2026",
    sections: [
      {
        heading: "1. Toplanan Veriler",
        list: [
          "Hesap ve iletişim verileri: ad, soyad, e-posta ve isteğe bağlı telefon bilgisi.",
          "Ücretli hizmet verileri: müşteri türü, fatura adresi ve uygulanabilir olduğu ölçüde T.C. kimlik numarası, vergi kimlik numarası veya yabancı kimlik/pasaport bilgisi.",
          "İşlem verileri: sipariş ve ödeme geçmişi, fatura kayıtları, destek talepleri, yönetimsel müdahale ve güvenlik olay kayıtları.",
          "Teknik veriler: IP adresi, oturum ve tarayıcı bilgisi, erişim, dağıtım, derleme ve uygulama işlem kayıtları (log).",
          "Ücretsiz deneme başlatmak için T.C. kimlik numarası veya ödeme bilgisi zorunlu değildir.",
        ],
      },
      {
        heading: "2. İşleme Amaçları",
        body: [
          "Hesap ve işlem verileri; hizmetin kurulması ve yürütülmesi, destek verilmesi, ücretli siparişlerin ödeme ve fatura süreçlerinin yürütülmesi, müşteri türünün belirlenmesi ve vergi/muhasebe yükümlülüklerinin yerine getirilmesi amacıyla işlenir.",
          "Kimlik/vergi bilgileri, her nihai tüketici faturası için koşulsuz bir zorunluluk olduğu varsayımıyla değil; müşteri türü ve uygulanabilir mevzuatın gerektirdiği hâllerde, ayrıca ölçülü hesap ve ödeme güvenliği kontrolleri için işlenir.",
          "IP, oturum, erişim, dağıtım ve derleme kayıtları; sistemi ve diğer kullanıcıları korumak, kötüye kullanım ve dolandırıcılığı önlemek, güvenlik olaylarını incelemek ve hukuki taleplere cevap verebilmek amacıyla işlenir.",
        ],
      },
      {
        heading: "3. Saklama Süresi",
        body: [
          "Veriler; işleme amacı için gerekli olan süre ve ilgili mevzuatta öngörülen zamanaşımı/saklama süreleri boyunca tutulur. Mali ve muhasebe kayıtları uygulanabilir mevzuatın gerektirdiği süreyle, güvenlik ve erişim kayıtları ise belirlenmiş güvenlik saklama takvimine göre saklanır; süre sonunda silinir, yok edilir veya anonim hâle getirilir.",
          "Hesap güvenliği amacıyla tutulan IP geçmişi, son görülme tarihinden itibaren 12 ay saklanır.",
        ],
      },
      {
        heading: "4. Üçüncü Taraflarla Paylaşım",
        body: [
          "Veriler; ödeme kuruluşları, mali müşavir/muhasebe hizmeti sağlayıcıları, alan adı tescil kurumları, veri merkezi ve teknik altyapı sağlayıcıları ile yalnızca ilgili hizmetin gerektirdiği ölçüde paylaşılabilir.",
          "T.C. kimlik numarası dâhil kimlik ve işlem bilgileri; yetkili mahkeme, savcılık, kolluk veya diğer kamu kurumlarının doğrulanmış, hukuka uygun ve yazılı talep ya da kararları üzerine, yalnızca talebin kapsamıyla sınırlı olarak ilgili kuruma aktarılabilir (bkz. Kabul Edilebilir Kullanım Politikası m.4).",
          "IP adreslerinden konum bilgisi belirlemek için genel IP adresi üçüncü taraf hizmetler olan ipwho.is'e, yedek olarak ip-api.com'a gönderilebilir (bkz. Çerez Politikası, bölüm 5).",
        ],
      },
      {
        heading: "5. Güvenlik Önlemleri",
        body: [
          "Aktarım sırasında TLS; telefon, açık adres ve kimlik/vergi numarası gibi hassas profil alanlarında AES-256-GCM ile uygulama düzeyinde şifreleme; anahtarların veriden ayrı yönetimi; rol tabanlı ve sınırlı erişim ile güvenlik olay kayıtları uygulanır.",
          "Kimlik numarası olağan kullanıcı ve yönetici ekranlarında açık metin olarak gösterilmez. Yetkili bir iş akışında çözülmesi gerektiğinde erişim, amaç ve kapsamla sınırlandırılır ve denetim kaydı oluşturulur. İlgili kişinin KVKK kapsamındaki erişim hakları saklıdır.",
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
    title: L("KVKK Aydınlatma Metni", "KVKK Privacy Notice", "KVKK 告知声明", "KVKK-Datenschutzhinweis", "Avis de confidentialité de KVKK"),
    short: L("KVKK Aydınlatma Metni", "KVKK Notice", "KVKK 声明", "KVKK-Meldung", "Avis de KVKK"),
    summary: L(
      "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu aydınlatma metni.",
      "Data controller notice under Turkish Personal Data Protection Law No. 6698.",
      "依据土耳其第 6698 号个人数据保护法的数据控制者告知。", "Mitteilung des für die Verarbeitung Verantwortlichen gemäß dem türkischen Datenschutzgesetz Nr. 6698.", "Avis au responsable du traitement en vertu de la loi turque no 6698 sur la protection des données à caractère personnel.",
    ),
    updated: "15 Eylül 2026",
    sections: [
      {
        heading: "1. Veri Sorumlusu",
        body: [
          `Veri sorumlusu sıfatıyla ${COMPANY.legalName} (MERSİS: ${COMPANY.mersis}), adresi: ${COMPANY.address}.`,
        ],
      },
      {
        heading: "2. İşlenen Veri Kategorileri ve Toplama Yöntemi",
        body: [
          "Hesap ve iletişim bilgileri kayıt/profil formlarından; sipariş, ödeme ve fatura bilgileri satın alma sürecinden; IP, oturum, erişim, dağıtım ve derleme kayıtları ise web sitesi, API ve barındırma altyapısının otomatik kayıtlarından elektronik ortamda elde edilir.",
          "T.C. kimlik numarası veya eşdeğer yabancı kimlik/vergi bilgisi ücretsiz deneme için zorunlu değildir; ücretli sipariş öncesinde müşteri türü, uygulanabilir faturalama/vergi yükümlülükleri ve ölçülü hesap/ödeme güvenliği kontrolleri kapsamında istenebilir.",
        ],
      },
      {
        heading: "3. İşleme Amaçları ve Hukuki Sebepler",
        list: [
          "Hesabın ve hizmetin kurulması, siparişin yürütülmesi ve destek verilmesi: sözleşmenin kurulması veya ifası için zorunluluk (m.5/2-c).",
          "Fatura, vergi ve muhasebe kayıtlarının oluşturulması ve saklanması: veri sorumlusunun hukuki yükümlülüğü (m.5/2-ç).",
          "IP/oturum/erişim ve teknik işlem kayıtlarıyla sistem güvenliği, kötüye kullanım ve dolandırıcılık önleme: temel hak ve özgürlüklere zarar vermemek kaydıyla meşru menfaat (m.5/2-f) ve uygulanabilir hukuki yükümlülükler.",
          "Yetkili makam taleplerine ve hukuki uyuşmazlıklara cevap verilmesi: hukuki yükümlülük (m.5/2-ç) ve bir hakkın tesisi, kullanılması veya korunması (m.5/2-e).",
          "Ticari elektronik ileti gönderimi için açık rıza (m.5/1).",
          "Reklam performansının ölçülmesi ve davranışsal analiz için açık rıza (m.5/1).",
        ],
      },
      {
        heading: "4. Alıcılar ve Aktarım Amaçları",
        body: [
          "Veriler; ödemenin alınması için ödeme kuruluşlarına, mali yükümlülüklerin yürütülmesi için mali müşavir/muhasebe hizmeti sağlayıcılarına, alan adı ve altyapı hizmetinin sunulması için ilgili tescil/veri merkezi/teknik hizmet sağlayıcılarına ve hukuki yükümlülükler kapsamında yetkili kamu kurumlarına, amaçla bağlantılı ve sınırlı olarak aktarılabilir.",
        ],
      },
      {
        heading: "5. Reklam Ölçümlemesi ve Profilleme",
        body: [
          "Açık rızanız bulunması hâlinde, site içindeki gezinme hareketleriniz reklam çalışmalarımızın sonuçlarını ölçmek ve size daha ilgili içerik sunmak amacıyla analiz edilebilir.",
          "Bu analiz sonucunda hakkınızda hukuki sonuç doğuran veya sizi önemli ölçüde etkileyen otomatik bir karar alınmaz; hizmet, fiyat ve destek koşullarınız bu analizden etkilenmez.",
          "Rızanızı dilediğiniz an geri alabilirsiniz. Geri alma, o ana kadar yapılmış işlemenin hukuka uygunluğunu etkilemez ancak sonrasında ölçümleme durdurulur.",
        ],
      },
      {
        heading: "6. Yurt Dışına Aktarım",
        body: [
          "Sunucu lokasyonu olarak yurt dışı seçilmesi hâlinde veriler, KVKK m.9 kapsamında ve gerekli güvenlik tedbirleri alınarak ilgili ülkeye aktarılabilir.",
        ],
      },
      {
        heading: "7. Resmi Kurumlarla Paylaşım ve Yetkili Erişim",
        body: [
          "T.C. kimlik numarası dâhil kimlik ve işlem verileri olağan panel ekranlarında açık olarak gösterilmez. Yalnızca görev ve yetkisi bulunan kişilerce, kayıt altına alınan sınırlı bir süreçte; doğrulanmış mahkeme kararı veya yetkili savcılık, kolluk ya da kamu kurumu talebine cevap vermek, hukuki yükümlülüğü yerine getirmek ya da ilgili kişinin kanuni hakkını kullanmasını sağlamak için çözülebilir.",
          "Resmi makamlara aktarım, talebin yetki ve kapsamı doğrulandıktan sonra yalnızca gerekli veriyle sınırlı tutulur. Bu hüküm, ilgili kişinin KVKK m.11 kapsamındaki haklarını ortadan kaldırmaz.",
        ],
      },
      {
        heading: "8. İlgili Kişinin Hakları (m.11)",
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
        heading: "9. Başvuru Yöntemi",
        body: [
          `Taleplerinizi ${COMPANY.email} adresine veya ${COMPANY.kepAddress} KEP adresine iletebilirsiniz. Başvurular en geç otuz (30) gün içinde sonuçlandırılır.`,
        ],
      },
    ],
  },
  {
    slug: "distance-sales-agreement",
    title: L("Mesafeli Satış Sözleşmesi", "Distance Sales Agreement", "远程销售协议", "Fernabsatzvertrag", "Contrat de vente à distance"),
    short: L("Mesafeli Satış Sözleşmesi", "Distance Sales", "远程销售协议", "Fernverkäufe", "Ventes à distance"),
    summary: L(
      "Elektronik ortamda kurulan satış ilişkisinin 6502 sayılı Kanun kapsamındaki koşulları.",
      "Terms of the sale concluded electronically under Turkish Law No. 6502.",
      "依据土耳其第 6502 号法律，以电子方式订立的销售条款。", "Verkaufsbedingungen, die elektronisch nach türkischem Gesetz Nr. 6502 abgeschlossen werden.", "Conditions de vente conclues par voie électronique en vertu de la loi turque no 6502.",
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
          "DeployVera'nın mevzuattan doğan haklara ek olarak sunduğu iade başvuru süresi, kapsamı ve istisnaları İptal ve İade Koşulları belgesinde açıklanır.",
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
    title: L("İptal ve İade Koşulları", "Cancellation and Refund Policy", "取消与退款政策", "Annullierungs- und Rückerstattungspolitik", "Politique d'annulation et de remboursement"),
    short: L("İptal ve İade", "Refunds", "退款政策", "Erstattungsbetrag", "Montant des restitutions"),
    summary: L(
      "Hizmet iptali, para iadesi ve istisnaların kapsamı.",
      "Service cancellation, refunds and the exclusions that apply.",
      "服务取消、退款及适用的除外情形。", "Service-Storno, Rückerstattungen und die Ausschlüsse, die gelten.", "Annulation du service, remboursements et exclusions qui s'appliquent.",
    ),
    updated: "8 Aralık 2026",
    sections: [
      {
        heading: "1. İlk Siparişin İlk Ödemesi: 30 Gün İçinde Tam İade",
        body: [
          "İlk yönetilen Docker barındırma siparişinizin ilk ödemesi için, sipariş tarihinden itibaren 30 gün içinde iade talep ederseniz ödediğiniz tutarın tamamı ödeme aracınıza iade edilir. Sipariş özetinde daha elverişli bir kampanya koşulu gösterilmişse o koşul uygulanır.",
        ],
      },
      {
        heading: "2. Sonraki Ödemeler ve Abonelik İptali",
        body: [
          "Abonelik, siz iptal etmedikçe her dönem sonunda kayıtlı kartınızdan otomatik olarak yenilenir ve ücretlendirilir. İkinci ve sonraki yenileme ödemeleri için para iadesi yapılmaz.",
          "Aboneliğinizi panelden dilediğiniz zaman iptal edebilirsiniz. İptal, bir sonraki yenilemeyi durdurur; hizmetiniz ödemesini yaptığınız dönemin bitiş tarihine kadar kullanıma devam eder ve o tarihte durdurulur. Yenileme tarihinden önce iptal ettiğinizde ek ücret alınmaz.",
        ],
      },
      {
        heading: "3. Yasal Haklarınız Saklıdır",
        body: [
          "Bu koşullar, tüketici olarak sahip olduğunuz zorunlu yasal hakları (örneğin cayma hakkı ve ayıplı hizmete ilişkin haklar) sınırlamaz. Yasal olarak geçerli bir hakkınız varsa o hak, bu politikadan bağımsız olarak uygulanır.",
        ],
      },
      {
        heading: "4. İade Kapsamı Dışındakiler",
        list: [
          "Alan adı tescil ve yenileme bedelleri.",
          "SSL sertifikaları ve üçüncü taraf lisansları (cPanel, LiteSpeed, yazılım lisansları).",
          "Kurulum ve taşıma gibi tek seferlik hizmet bedelleri.",
          "Kullanım politikası ihlali nedeniyle kapatılan hesaplar.",
        ],
      },
      {
        heading: "5. İade Süreci",
        body: [
          "İade talepleri müşteri paneli üzerinden destek talebi açılarak iletilir. Onaylanan iadeler, ödemenin yapıldığı yönteme 3-10 iş günü içinde aktarılır.",
        ],
      },
    ],
  },
  {
    slug: "delivery-and-provisioning",
    title: L("Dijital Teslimat ve Kurulum Koşulları", "Digital Delivery and Provisioning", "数字交付与开通条款", "Digitale Lieferung und Bereitstellung", "Livraison et fourniture numériques"),
    short: L("Teslimat ve Kurulum", "Delivery & Provisioning", "交付与开通", "Lieferung & Bereitstellung", "Livraison et fourniture"),
    summary: L(
      "Dijital hizmetin ne zaman, nasıl ve hangi koşullarda kullanıma açıldığını açıklar.",
      "Explains when and how the digital service is provisioned and made available.",
      "说明数字服务何时、如何以及在何种条件下开通。", "Erklärt, wann und wie der digitale Dienst bereitgestellt und zur Verfügung gestellt wird.", "Explique quand et comment le service numérique est fourni et rendu disponible.",
    ),
    updated: "10 Eylül 2026",
    sections: [
      {
        heading: "1. Teslimat Yöntemi",
        body: [
          "DeployVera fiziksel ürün göndermez. Satın alınan barındırma hizmeti, ödeme onayı ve güvenlik kontrollerinin ardından müşteri hesabında elektronik olarak kullanıma açılır.",
        ],
      },
      {
        heading: "2. Kurulum Süresi",
        body: [
          "Otomatik kuruluma uygun Docker paketleri kural olarak ödeme onayından sonra birkaç dakika içinde hazırlanır. Sağlayıcı, depo veya altyapı kaynaklı gecikmelerde durum panelde gösterilir ve müşteri bilgilendirilir.",
        ],
      },
      {
        heading: "3. Teslimin Tamamlanması",
        body: [
          "Hizmetin panelde aktif görünmesi ve erişim/dağıtım bilgilerinin hesaba tanımlanması elektronik teslim sayılır. Müşteri, eksik veya hatalı kurulumları destek talebiyle bildirebilir.",
        ],
      },
      {
        heading: "4. İptal ve İade",
        body: [
          "İade kapsamı, istisnalar ve başvuru yolu İptal ve İade Koşulları belgesinde açıklanır. İade, onaylandıktan sonra ödemenin yapıldığı araca gönderilir.",
        ],
      },
    ],
  },
  {
    slug: "pre-information-form",
    title: L("Mesafeli Satış Ön Bilgilendirme Formu", "Pre-contract Information Form", "远程销售合同前信息表", "Vorvertragliches Informationsformular", "Formulaire de renseignements précontrat"),
    short: L("Ön Bilgilendirme Formu", "Pre-contract Information", "合同前信息", "Vorvertragliche Informationen", "Information préalable au contrat"),
    summary: L(
      "Sipariş öncesi satıcı, hizmet, toplam bedel, ifa ve başvuru yollarına ilişkin temel bilgiler.",
      "Key information about the seller, service, total price, performance and complaint channels before ordering.",
      "下单前有关卖方、服务、总价、履行及申诉渠道的关键信息。", "Wichtige Informationen über den Verkäufer, Service, Gesamtpreis, Leistung und Beschwerdekanäle vor der Bestellung.", "Informations clés sur le vendeur, le service, le prix total, la performance et les canaux de plainte avant la commande.",
    ),
    updated: "10 Eylül 2026",
    sections: [
      {
        heading: "1. Sağlayıcı",
        list: [
          `Unvan: ${COMPANY.legalName}`,
          `Adres: ${COMPANY.address}`,
          `E-posta: ${COMPANY.email}`,
          `Telefon: ${COMPANY.phone}`,
          `Tescil durumu: ${COMPANY.registrationStatus}`,
        ],
      },
      {
        heading: "2. Hizmet ve Toplam Bedel",
        body: [
          "Hizmetin temel nitelikleri, dönemsel fiyatı, KDV ve ödenecek toplam tutar sipariş ile ödeme ekranlarında ödeme emrinden hemen önce gösterilir. Müşteri bu özeti kontrol etmeden ödeme başlatamaz.",
        ],
      },
      {
        heading: "3. İfa, Cayma ve İade",
        body: [
          "Müşterinin açık onayıyla dijital hizmet ödeme onayından sonra hemen kurulmaya başlanır. Cayma hakkı, istisnalar ve DeployVera'nın sunduğu varsa ek iade imkânları Mesafeli Satış Sözleşmesi ile İptal ve İade Koşulları'nda açıklanır.",
        ],
      },
      {
        heading: "4. Başvuru ve Şikâyet",
        body: [
          `Müşteri destek talebini panelden veya ${COMPANY.email} adresinden iletebilir. Tüketici işlemlerinde Tüketici Hakem Heyeti ve Tüketici Mahkemesine başvuru hakları saklıdır.`,
        ],
      },
    ],
  },
  {
    slug: "cookie-policy",
    title: L("Çerez Politikası", "Cookie Policy", "Cookie 政策", "Cookie-Richtlinie", "Politique relative aux cookies"),
    short: L("Çerez Politikası", "Cookies", "Cookie 政策", "Cookies", "Cookies"),
    summary: L(
      "Sitede kullanılan çerez türleri ve tercihlerinizi nasıl yöneteceğiniz.",
      "The cookie types we use and how to manage your preferences.",
      "本站使用的 Cookie 类型以及如何管理偏好。", "Die von uns verwendeten Cookie-Typen und wie Sie Ihre Präferenzen verwalten.", "Les types de cookies que nous utilisons et comment gérer vos préférences.",
    ),
    updated: "20 Aralık 2026",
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
  "deployvera_refresh: API alanında HttpOnly oturum yenileme çerezi. Beni hatırla kapalıyken tarayıcı oturumu ve sunucuda 12 saat; açıkken en fazla 30 gün.",
  "deployvera_user: giriş görünümünü sağlayan, yetki vermeyen oturum ipucu. Tarayıcı oturumu veya Beni hatırla ile 30 gün.",
  "deployvera_lang ve deployvera_theme: seçtiğiniz dil ve tema, 1 yıl. Birinci taraf tercih çerezleridir.",
  "deployvera_measurement_consent: isteğe bağlı ölçüm kararı, localStorage içinde siz değiştirene veya silene kadar.",
  "İzin varsa deployvera_journey_session_v1 sessionStorage içinde tutulur ve 30 dakika hareketsizlikte yenilenir. deployvera_journey_last_visit son ziyaret zamanını localStorage içinde tutar. İzin geri alındığında bu isteğe bağlı kayıtlar temizlenir.",
  "deployvera_attribution ve deployvera_ref_code: ziyaretçinin kayıt sayfasına nasıl ulaştığını (yönlendiren kaynak türü, utm_*, gclid ve fbclid etiketleri, ilk açılan sayfa yolu ve ?ref= kodu) kaydeden kayıt kaynağı kayıtları. Kesinlikle gerekli olduklarından izin istemez; çerez değildir, localStorage'a da yazılmaz, yalnızca sessionStorage içinde durur. Sekme kapanınca silinir, tarayıcıdan yalnızca kayıt formuyla birlikte gönderilir ve siteler arası izleme için hiçbir zaman kullanılmaz.",
  "Ziyaretçi davranışı ölçümüne izin verildiğinde sessionStorage içinde rastgele bir oturum kimliği, localStorage içinde tekrar ziyaret işareti tutulur. İzin geri alındığında bu isteğe bağlı kayıtlar temizlenir."
],
      },
      {
        heading: "3. İstatistik ve Reklam Çerezleri",
        body: [
          "İsteğe bağlı ürün ölçümü yalnızca Kabul et seçiminizden sonra çalışır. Önceden tanımlı 25 aşamada işlem türü, sonuç ve süre kaydedilir; bunlar arasında yükseltme önerisi ve limit uyarısıyla etkileşiminiz, ödeme penceresinin açılması, tamamlanması veya kapatılması, iptal ve art arda hızlı tıklama (bir şeyin takıldığına işaret eder) anları da bulunur. Hangi düğmeye bastığınız ya da ne yazdığınız değil, yalnızca aşama, sonuç ve süre kaydedilir; giriş yaptıysanız hesabınızla ilişkilendirilebilir. Form içerikleri, şifreler ve depo kodu bu ölçüme dahil değildir. Google Analytics ve reklam izleme kodları bu sürümde yüklenmez.",
          "Kabul et seçerseniz ve tarayıcınız Do Not Track veya Global Privacy Control sinyali göndermiyorsa, herkese açık sayfalarda birinci taraf ziyaretçi davranışı ölçümü de çalışabilir. Ziyaret edilen sayfa, geldiğiniz kaynak (yönlendiren alan adı ve kampanya etiketleri), tıklamanın sayfa üzerindeki konumu (yüzde olarak), sayfada geçirilen süre ve kaydırma derinliği kaydedilir. Bu kayıtlara IP adresi, kullanıcı kimliği ve serbest metin dahil edilmez; hesap, yönetim ve giriş sayfaları ölçülmez. Bu olaylar 90 gün sonra silinir.",
        ],
      },
      {
        heading: "4. Tercihlerin Yönetimi",
        body: [
          "Yalnızca zorunlu veya Reddet, isteğe bağlı ölçümü kapatır ve panel erişiminizi engellemez. Tercihinizi footer’daki Çerez tercihleri üzerinden değiştirebilir veya geri alabilirsiniz. Zorunlu oturum çerezlerini tarayıcınızdan ayrıca engellerseniz giriş çalışmayabilir. Beni hatırla seçeneği giriş formunda ayrı yönetilir.",
          "Ölçüm tercihi localStorage içindeki deployvera_measurement_consent kaydında siz silene veya değiştirene kadar saklanır. İzin verilirse ürün ölçümü oturum kimliği sessionStorage içinde 30 dakikalık hareketsizlik süresiyle tutulur. 180 günden eski ürün ölçümü olayları periyodik olarak temizlenir. Oturum çerezleri ve dil/tema tercihleri bu isteğe bağlı ölçümden ayrıdır.",
        ],
      },
      {
        heading: "5. Hesap Güvenliği İçin IP Kaydı",
        body: [
          "Bu bölüm bir çerezi değil, sunucu tarafındaki güvenlik kaydını anlatır ve isteğe bağlı ölçüm tercihinize bağlı değildir.",
          "Hesap güvenliği ve kötüye kullanımın önlenmesi amacıyla giriş, oturum ve parola sıfırlama işlemlerinde kullanılan IP adresi; ilk ve son görülme zamanı ile tarayıcı bilgisiyle birlikte hesabınıza bağlı olarak kaydedilir. Hukuki dayanak, DeployVera'nın hesapları ve hizmeti koruma yönündeki meşru menfaatidir. Kayıtlar son görülmeden itibaren 12 ay saklanır, ardından silinir.",
          "Bu kayıtlara yalnızca yetkili yöneticiler erişebilir ve her erişim denetim kaydına yazılır.",
          "IP adresinden ülke, şehir ve internet sağlayıcısı bilgisini belirlemek için genel IP adresi üçüncü taraf konum hizmeti ipwho.is'e, bu hizmete ulaşılamazsa ip-api.com'a gönderilebilir. Yalnızca IP adresi gönderilir; ip-api.com çağrısı şifrelenmemiş HTTP bağlantısıyla yapılır. Sonuçlar önbelleğe alınır. Bu sağlayıcıların kendi koşulları geçerlidir ve verileri Türkiye dışında işleyebilirler.",
        ],
      },
    ],
  },
  {
    slug: "sla",
    title: L("Hizmet Seviyesi Hedefleri", "Service Level Targets", "服务水平目标", "Dienstleistungsebenen-Ziele", "Objectifs en matière de niveau de service"),
    short: L("Hizmet Hedefleri", "Service Targets", "服务目标", "Dienstleistungsziele", "Objectifs de service"),
    summary: L(
      "Erişilebilirlik hedefi, ölçüm yöntemi ve kapsam dışı durumlar.",
      "Availability targets, measurement and exclusions.",
      "可用性目标、衡量方法和排除情况。", "Verfügbarkeitsziele, Messungen und Ausschlüsse.", "Objectifs de disponibilité, mesures et exclusions.",
    ),
    updated: "1 Eylül 2026",
    sections: [
      {
        heading: "1. Erişilebilirlik Hedefi",
        body: [
          "Ağ ve sunucu altyapısı için aylık %99,9 erişilebilirlik hedeflenir. Bu bir hizmet kredisi veya kesintisiz çalışma garantisi değildir; bağlayıcı bir SLA yalnız sipariş özetinde ayrıca ve açıkça sunulursa geçerlidir.",
        ],
      },
      {
        heading: "2. Ölçüm",
        body: [
          "Erişilebilirlik, DeployVera'nın hizmet uçlarına ait sunucu tarafı kayıtları ve izleme verileri üzerinden aylık olarak değerlendirilir. Müşteri uygulamasının kendi hataları erişilebilirlik hesabına dâhil edilmez.",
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
        heading: "4. Bildirim",
        body: [
          "Erişilebilirlik sorunu destek talebiyle bildirilebilir. Sipariş özetinde ayrıca bir hizmet kredisi programı tanımlanmamışsa otomatik kredi hakkı doğmaz; tüketicinin emredici mevzuattan kaynaklanan hakları saklıdır.",
        ],
      },
    ],
  },
  {
    slug: "acceptable-use",
    title: L("Kabul Edilebilir Kullanım Politikası", "Acceptable Use Policy", "可接受使用政策", "Zulässige Nutzungsrichtlinie", "Politique d'utilisation acceptable"),
    short: L("Kullanım Politikası", "Acceptable Use", "使用政策", "Annehmbare Verwendung", "Utilisation acceptable"),
    summary: L(
      "Paylaşımlı altyapıda yasak olan kullanım biçimleri ve kaynak sınırları.",
      "Prohibited uses and resource limits on our shared infrastructure.",
      "共享架构上禁止的使用方式与资源限制。", "Verbotene Nutzungen und Ressourcengrenzen für unsere gemeinsame Infrastruktur.", "Les utilisations interdites et les limites de ressources de notre infrastructure partagée.",
    ),
    updated: "1 Aralık 2026",
    sections: [
      {
        heading: "1. Yasaklı İçerik ve Faaliyetler",
        list: [
          "Telif hakkı ihlali oluşturan veya yasa dışı içerik barındırmak.",
          "İstenmeyen toplu e-posta (spam) göndermek.",
          "Zararlı yazılım, oltalama (phishing) sayfası veya komuta-kontrol altyapısı barındırmak.",
          "Üçüncü sistemlere yönelik izinsiz tarama veya saldırı gerçekleştirmek.",
          "Kripto para madenciliği ve benzeri sürekli yoğun işlemci kullanımı.",
          "Trafik aktaran proxy, VPN veya tünel servisi barındırmak (ör. VLESS, VMess, Trojan, Shadowsocks, Hysteria ya da VPN çıkış noktaları). Bu yasak; şifre veya anahtarla korunan, tek kullanıcılı ve yalnızca kendi trafiğinizi taşıyan kurulumları da kapsar. Kendi uygulamanızın önünde çalışan ters proxy ve API ağ geçitleri (ör. nginx, Caddy, Traefik) bu kapsamda değildir. Meşru bir amaçla istisna gerekiyorsa yayından önce destek ekibinden yazılı onay alınmalıdır; her talep ayrı değerlendirilir ve verilen onay geri alınabilir.",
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
      {
        heading: "4. Yasa Dışı Kullanımda Kimlik Bilgisinin Paylaşılması",
        body: [
          "Hizmetin bu maddede sayılan yasaklı bir amaçla ya da başka bir şekilde hukuka aykırı kullanıldığına dair makul şüphe oluşması durumunda ilgili hesap, IP/oturum, erişim, dağıtım, derleme ve uygulama işlem kayıtları güvenlik incelemesi için korunabilir ve hizmet tedbiren sınırlandırılabilir.",
          "Hesap sahibinin kimlik bilgileri (mevcut olduğu ölçüde T.C. kimlik numarası, yabancı kimlik/vergi bilgisi, iletişim ve fatura bilgileri dâhil) ile ilgili işlem kayıtları; adli veya idari soruşturma yürüten yetkili mahkeme, savcılık, kolluk ya da diğer kamu kurumlarının doğrulanmış, yazılı ve hukuka uygun talep veya kararları doğrultusunda, yalnızca gerekli kapsamla sınırlı olarak ilgili kuruma aktarılır.",
          "Ücretsiz denemede T.C. kimlik numarası zorunlu olmadığından, bu hesaplarda mevcut hesap bilgileri ile teknik kayıtlar üzerinden inceleme yürütülür. Veriler resmi talep dışında pazarlama amacıyla üçüncü kişilerle paylaşılmaz.",
        ],
      },
    ],
  },
];

export function findLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);
}
