# optikazenica.rs: objava sajta

Ovaj folder je gotov statički sajt. Nema build koraka: prebaci sve fajlove u koren repozitorijuma (ili ga prevuci na Netlify).

## Objava
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / root. Fajl `CNAME` već sadrži `www.optikazenica.rs`. U DNS-u dodaj `CNAME` zapis: `www` pokazuje na `KORISNIK.github.io`.
- **Netlify / Cloudflare Pages:** prevuci folder. Fajl `_headers` podešava keš i bezbednosna zaglavlja.
- **Vercel:** uvezi repozitorijum, Framework: Other, Output: koren. `vercel.json` uključuje kosu crtu na kraju adrese.
- Podesi da `optikazenica.rs` (bez www) preusmerava (301) na `https://www.optikazenica.rs`.

## Posle objave (važno za Google)
1. Google Search Console > Dodaj vlasnika domena > potvrdi preko DNS-a.
2. Sitemaps > unesi `https://www.optikazenica.rs/sitemap.xml`.
3. URL Inspection > unesi početnu i svaki članak > "Request indexing".
4. Isto uradi u Bing Webmaster Tools (može uvoz iz Search Console).
5. Proveri jednu stranicu u Rich Results Test (search.google.com/test/rich-results).

## Struktura adresa
- `/` početna
- `/journal/vid-i-dioptrija/`, `/journal/izbor-naocara/`, `/journal/decije-naocare/`, `/journal/suncane-naocare/`, `/journal/naocare-za-ekran/`, `/journal/brendovi/`, `/journal/o-nama/` teme
- `/journal/<naslov-članka>/` svaki članak (11 članaka, uz 4 rubrike, početnu i 404)
- `/en/...` engleska verzija svake stranice (prevod je u `en/dict.json` izvora)
- `/sitemap.xml`, `/robots.txt`, `/feed.xml`

## Napomene
- Forma za email u "Journal Bridge" još ne čuva adrese. Treba joj servis (na primer Netlify Forms ili Mailchimp).
- Tekstovi o zdravlju nisu pregledani od strane stručnjaka. Pre objave razmisli da ih pregleda optometrista ili oftalmolog.
- Fotografije moraju imati dozvolu za korišćenje.
