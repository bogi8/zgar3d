# zgar3d.ro

Site de prezentare pentru figurine printate 3D cu Zgâr, Mircea și racheta, din jocul „Mircea pe Lună”, după desenele lui David.
Prototip: site-ul are două oferte — figurina după desenul copilului (oferta principală) și personajele din joc (Zgâr, Mircea, racheta). Zgâr rămâne mascota site-ului. Nu adăuga alte produse sau pagini fără să fie cerute.

## Cum lucrăm
- Utilizatorul învață. Explică în română, simplu, ce faci și de ce, înainte să modifici.
- Un singur pas o dată. Arată planul scurt și așteaptă aprobarea.
- După fiecare pas care merge, propune un commit cu mesaj clar.
- Utilizatorul testează singur în browser. Nu instala unelte de testare automată.

## Fișiere
- `index.html`: textele, structura și stilurile (CSS lângă fiecare secțiune)
- `modele.js`: personajele 3D, Luna, luminile
- `pagina.js`: animația de sus și configuratorul (culori, mărimi, prețuri)
- `img/`: desenele lui David și imaginile

Fără framework și fără build: HTML, CSS, JavaScript și Three.js r128 de pe cdnjs.
Pornire locală: `npx serve` (deschis cu dublu-click, desenul nu se încarcă în scena 3D).

## Reguli
- Formele, proporțiile și culorile originale ale personajelor din `modele.js` sunt aprobate de David. Nu le schimba.
- Site-ul trebuie să rămână rapid pe telefon: scenele 3D se opresc când nu sunt pe ecran, imaginile noi stau sub 150 KB.
- Păstrează varianta fără animații pentru `prefers-reduced-motion`.
- Nu inventa recenzii, termene, materiale, certificări sau prețuri. Prețurile de acum sunt de probă.
- Despre David apare doar prenumele. Fără vârstă, școală sau nume de familie.
- Nu pune chei sau parole în cod.

## De făcut
- [ ] Ajustări de aspect
- [ ] Formular care trimite pe email
- [ ] Prețuri reale
- [ ] Pagini legale (confidențialitate, termeni, retur)
- [ ] GitHub, Vercel, domeniul zgar3d.ro
