import type { Language } from "../i18n/config";

type SliderCopy = {
  heading: string; lead: string; cpu: string; ram: string; more: string;
  fits: string; free: string; perMonth: string; choose: string;
  overflow: string; waitlist: string; boxLabel: string;
};

export const SLIDER_COPY: Record<Language, SliderCopy> = {
  tr: {
    heading: "Ne kadar kaynak lazım?", lead: "Kaydırıcıları oynat; ihtiyacını karşılayan en küçük paketi gösterelim.",
    cpu: "CPU (vCPU)", ram: "RAM", more: "{n}+ (daha fazla)",
    fits: "En küçük uygun paket: {plan}", free: "Süresiz ücretsiz", perMonth: "/ ay", choose: "Bu paketi seç",
    overflow: "Bu kutu taştı: şu an hiçbir paket bu kaynağı karşılamıyor.", waitlist: "Business bekleme listesi / bize yaz",
    boxLabel: "Seçilen kaynakların konteyner kutusundaki doluluğu",
  },
  en: {
    heading: "How many resources do you need?", lead: "Move the sliders and we will show the smallest plan that covers it.",
    cpu: "CPU (vCPU)", ram: "RAM", more: "{n}+ (more)",
    fits: "Smallest matching plan: {plan}", free: "Free forever", perMonth: "/ mo", choose: "Choose this plan",
    overflow: "The box overflowed: no plan covers this much right now.", waitlist: "Business waitlist / write to us",
    boxLabel: "How full the container box is for the selected resources",
  },
  de: {
    heading: "Wie viele Ressourcen brauchen Sie?", lead: "Bewegen Sie die Regler; wir zeigen den kleinsten passenden Tarif.",
    cpu: "CPU (vCPU)", ram: "RAM", more: "{n}+ (mehr)",
    fits: "Kleinster passender Tarif: {plan}", free: "Dauerhaft kostenlos", perMonth: "/ Monat", choose: "Diesen Tarif wählen",
    overflow: "Der Container ist übergelaufen: Aktuell deckt kein Tarif so viel ab.", waitlist: "Business-Warteliste / schreiben Sie uns",
    boxLabel: "Füllstand des Container-Kastens für die gewählten Ressourcen",
  },
  fr: {
    heading: "De quelles ressources avez-vous besoin ?", lead: "Déplacez les curseurs ; nous affichons le plus petit forfait qui convient.",
    cpu: "CPU (vCPU)", ram: "RAM", more: "{n}+ (plus)",
    fits: "Plus petit forfait adapté : {plan}", free: "Gratuit sans limite de durée", perMonth: "/ mois", choose: "Choisir ce forfait",
    overflow: "La boîte déborde : aucun forfait ne couvre cela pour le moment.", waitlist: "Liste d’attente Business / écrivez-nous",
    boxLabel: "Remplissage de la boîte conteneur pour les ressources choisies",
  },
  zh: {
    heading: "需要多少资源？", lead: "拖动滑块，我们会显示能满足需求的最小套餐。",
    cpu: "CPU（vCPU）", ram: "内存", more: "{n}+（更多）",
    fits: "最小匹配套餐：{plan}", free: "永久免费", perMonth: "/ 月", choose: "选择此套餐",
    overflow: "容器溢出了：目前没有套餐能满足这么多资源。", waitlist: "Business 候补名单 / 联系我们",
    boxLabel: "所选资源在容器盒中的占满程度",
  },
};
