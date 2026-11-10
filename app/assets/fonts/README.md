# Local web fonts

Inter (normal, weights 300–800) and Playfair Display (italic, weights 400–600)
are variable WOFF2 fonts supplied by Google Fonts. Only the Latin and Latin
Extended subsets are included; other characters use the existing system fallback.
The original unicode ranges are retained in app/app.css. Playfair Display is used only by the 10 November memorial overlay (`.memorial-quote`) and `scripts/export-memorial-assets.mjs`; the product UI is Inter only. Both families use
font-display: optional: slow connections keep the system fallback instead of
waiting for fonts or shifting text after it has appeared. Cached fonts are used
on later visits.

Source: https://fonts.googleapis.com/css2?family=Inter:wght@300..800&family=Playfair+Display:ital,wght@1,400..600&display=swap
Retrieved 2026-09-29. The accompanying OFL files contain the upstream licenses.
