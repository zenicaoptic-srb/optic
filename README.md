# Vision Journal

Gotov sajt je `index.html` (fontovi i logo su ugrađeni) uz folder `img/`.
Postavi oba na bilo koji statički hosting (GitHub Pages, Netlify, Vercel). Ne treba build.

React se učitava sa cdnjs.cloudflare.com, pa sajt traži internet.

## Izvorni kod (`source/`)
- `src.html`: ljuska stranice i logika
- `w/articles.js`: tekstovi članaka
- `w/widgets.jsx` i `w/widgets.css`: interaktivni delovi
- `w/faq.json`: pitanja za glavni članak
- `build.py`: sastavlja `index.html` (putanje u njemu treba prilagoditi: esbuild, fontovi, `logo.svg`)

## Napomene
- Sajt radi sa hash adresama (`#clanak-...`). Za pravi SEO treba posebna stranica za svaki članak.
- Fotografije u `img/` verovatno nisu licencirane. Zameni ih pre objave.
- Lista čekanja ne čuva email adrese.
