import type { Language } from "../../i18n/config";

/** Alt text for the text-free covers drawn by scripts/export-blog-covers.mjs. */
export const COVER_ALT: Record<string, Record<Language, string>> = {
  "react-vite-portfolyo-yayinlama": {
    tr: "Yeşil zemin üzerinde bir tarayıcı penceresi ve aynı sayfaya bağlanan üç adres çizgisi",
    en: "A browser window on green, with three address lines leading to the same page",
    de: "Ein Browserfenster auf Grün, drei Adresszeilen führen zur selben Seite",
    fr: "Une fenêtre de navigateur sur fond vert, trois adresses menant à la même page",
    zh: "绿色背景上的浏览器窗口，三条地址线指向同一个页面",
  },
  "docker-projesi-nasil-yayinlanir": {
    tr: "Yeşil zemin üzerinde üst üste imaj katmanlarından çalışan bir konteynere giden ok",
    en: "Stacked image layers with an arrow to a running container, on green",
    de: "Gestapelte Image-Schichten mit Pfeil zu einem laufenden Container, auf Grün",
    fr: "Des couches d’image empilées et une flèche vers un conteneur en marche, sur fond vert",
    zh: "绿色背景上的多层镜像，箭头指向运行中的容器",
  },
  "vercel-alternatifi-serverless-docker": {
    tr: "Yeşil zemin üzerinde iki şerit: biri kesik kesik bloklar, diğeri kesintisiz tek çubuk",
    en: "Two lanes on green: one with separate blocks, one with a single unbroken bar",
    de: "Zwei Spuren auf Grün: eine mit einzelnen Blöcken, eine mit einem durchgehenden Balken",
    fr: "Deux couloirs sur fond vert : l’un en blocs séparés, l’autre d’une seule barre continue",
    zh: "绿色背景上的两条轨道：一条是分散的方块，一条是连续的长条",
  },
  "nodejs-docker-ile-yayinlama": {
    tr: "Yeşil zemin üzerinde bir konteynerin kapısına dışarıdan ulaşan ok",
    en: "An arrow from outside reaching the port of a container, on green",
    de: "Ein Pfeil von außen erreicht den Port eines Containers, auf Grün",
    fr: "Une flèche venant de l’extérieur atteint le port d’un conteneur, sur fond vert",
    zh: "绿色背景上，一支来自外部的箭头到达容器端口",
  },
  "paas-fiyatlandirmasi-kaynak-planlama": {
    tr: "Yeşil zemin üzerinde farklı oranlarda dolu üç kaynak çubuğu",
    en: "Three resource bars filled to different levels, on green",
    de: "Drei unterschiedlich weit gefüllte Ressourcenbalken auf Grün",
    fr: "Trois barres de ressources remplies à des niveaux différents, sur fond vert",
    zh: "绿色背景上三条填充程度不同的资源条",
  },
};
