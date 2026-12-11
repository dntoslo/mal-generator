# Turposten

Et lite nettverktøy for turlag og betjente hytter i DNT Oslo og Omegn. Het Turplakaten fram til oktober 2026. Du velger hvem som legger ut og hva du vil fortelle, fyller inn, velger bilde og laster ned et ferdig bilde til Facebook og Instagram. Logo, farger, fonter og oppsett er låst til DNTs profil, så resultatet blir riktig uten designkunnskap, og uten KI-genererte bilder. Ved siden av bildet står et forslag til tekst til innlegget, som kan kopieres.

Malene:

- **Turkalender** (turlag): flere turer i én liste, for uka eller måneden.
- **Program** (hytter): flere programpunkter i én liste, f.eks. påskeprogram.
- **Sesong og booking** (hytter): vi åpner, booking åpner, ledige senger, takk for sesongen eller vi søker folk.
- **Mat og meny** (hytter): dagens middag, gourmethelg eller pizzakveld.
- **Arrangement**: ett arrangement, som tur, kurs eller dugnad.
- **Turtips**: ett turmål med kort tekst og fakta som lengde, varighet og gradering. Hyttene får ferdige turforslag fra UT.no.
- **Postkort**: et fint bilde med signatur og nesten ingen tekst.

Fra desember 2026 lager Turposten også **plakater til utskrift**, som PDF i A4 eller A3. Velg «Plakat til utskrift» øverst i skjemaet. Det er fire plakater: Arrangement, Åpen hytte, Bli medlem (med QR-kode til dnt.no/medlem) og Oppslag (foto og nummererte punkter, f.eks. «Slik gjør vi det på hytta»). Du bytter tekst og bilde, og velger mellom beige ark med bildet under eller foto over hele arket. Det ene som skal ropes ut, kan stå i et klistremerke. Skriv ut i «Faktisk størrelse» eller 100 %.

## Slik brukes det

1. Velg hvem som legger ut: turlag eller betjent hytte. Hyttene kan få sin egen lenke, f.eks. `https://dntoslo.github.io/mal-generator/?hytte=leirvassbu`, der hytta er valgt på forhånd.
2. Velg hva du vil fortelle. Formatet velger du over bildet: Innlegg (1080 × 1350) eller Historie (1080 × 1920). Turkalender og program kan også lages som Karusell: forside, listen fordelt på så mange bilder som trengs, og «Godt å vite» til slutt hvis du fyller det inn.
3. Velg hvor mye tekst som skal stå på bildet: «Bare bilde», «Bilde med tittel» (standard) eller «Bilde og tekst». I koden og dokumentasjonen heter nivåene Postkort, Merkelapp og Plakat. «Bare bilde» har tre signaturer å velge mellom. Turkalender og program har ett oppsett: foto øverst og listen under, med det som skjer samme dag samlet under én dato.
4. Fyll inn innholdet. Tomme felt vises ikke i bildet. Får ikke innholdet plass, sier skjemaet fra.
5. Last opp et eget foto, eller bruk eksempelbildet. Hyttene har tre egne bilder hver. Trykk «Juster utsnitt» og dra i bildet for å flytte det. Zoom med skyveknappen under bildet.
6. Trykk «Ny variant» under bildet for annen farge og plassering, så innleggene ikke blir like fra gang til gang.
7. Trykk «Last ned bildet», og kopier teksten til innlegget. En karusell lastes ned som flere bilder etter hverandre. På mobil kan bildene deles eller lagres i bildebiblioteket i ett trykk.

Det du fyller inn huskes i nettleseren til neste gang. «Tøm skjemaet» nullstiller. Får du ikke lastet ned bildet, forklarer «Får du ikke lastet ned?» hva du kan gjøre.

## Mappestruktur

```
index.html            skjema og forhåndsvisning
css/tokens.css        DNTs designtokens og fonter
css/app.css           stiler for skjema og plakat
js/app.js             starter verktøyet (ES-modul)
js/konstanter.js      maler, tekststørrelser, formater, eksempelbilder
js/tilstand.js        tilstanden og standardskjemaet med eksempeltekst
js/lagring.js         lagring i nettleseren (felttabellen FELT)
js/utskrift.js        plakatene til utskrift
js/qr.js, js/pdf.js   QR-kode og PDF, skrevet for Turposten uten bibliotek
js/*.js               resten av logikken, én modul per oppgave (se CLAUDE.md)
js/hytter.js          de 25 betjente hyttene med fakta og eksempelbilder
kontroll.html         tegner alle maler og sammenligner med en referanse
js/vendor/            html2canvas 1.4.1 (bildeeksport)
assets/fonts/         ABC Social, ABC Social Extended, Whitman (lisensierte)
assets/img/           DNT-logo og Turbo
assets/img/eksempler/ 29 eksempelfoto til turlagene
assets/img/hytter/    3 foto per hytte, hentet fra UT.no
assets/img/hytter/turer/  foto til turforslagene fra UT.no
docs/design.md        begrunnelser bak størrelser og grenser
CLAUDE.md             kontekst for videre arbeid med Claude Code
```

Ingen byggesteg, ingen avhengigheter utover det som ligger i repoet.

## Kjøre lokalt

Nettleseren blokkerer fonter og eksport når filen åpnes direkte fra disk, så start en enkel server i rotmappen:

```bash
python3 -m http.server 8765
```

Åpne deretter http://127.0.0.1:8765/ i nettleseren.

## Publisere på GitHub Pages

Koden ligger i det offentlige repoet [github.com/dntoslo/mal-generator](https://github.com/dntoslo/mal-generator). Nettsiden publiseres fra `main` til `https://dntoslo.github.io/mal-generator/`.

**Slå på Pages første gang:** i repoet på GitHub, gå til Settings, Pages. Under «Build and deployment» velg «Deploy from a branch», branch `main`, mappe `/ (root)`. Lagre. Etter et minutt eller to er siden oppe. Filen `.nojekyll` sørger for at GitHub serverer filene som de er.

**Publisere endringer senere:** commit lokalt og push til `main`. Pages bygger på nytt automatisk.

**Bytt versjonsnummeret** når noe i `js/` eller `css/` er endret: søk etter `?v=` i `index.html` og bytt alle til dagens dato (f.eks. `?v=2026-10-16`, eller `-2`, `-3` ved flere samme dag). Pages ber nettleseren huske filene i ti minutter. Med nytt nummer henter nettleseren alle de nye filene samlet, og blander ikke gamle og nye moduler.

```bash
git add -A && git commit -m "Beskriv endringen" && git push
```

**Første innlogging:** GitHub godtar ikke passord over HTTPS. Når `git push` spør om passord, lim inn et personlig tilgangstoken (GitHub: Settings, Developer settings, Personal access tokens, med skrivetilgang til repoet). Alternativt installer GitHub CLI og kjør `gh auth login`. macOS husker innloggingen i nøkkelringen etterpå.

Verdt å vite:

- Repoet er offentlig inntil organisasjonen dntoslo får GitHub Team-lisens, og gjøres privat etter det (Settings, Danger zone, Change visibility). Pages fortsetter å virke fra privat repo på Team-planen. Nettsiden er uansett åpen for alle med lenken. DNT har lisens på fontene.
- Bruk repoet bare til Turposten. Ikke legg inn deltakerlister eller andre personopplysninger.

## Kontroll før publisering

`kontroll.html` (åpne http://127.0.0.1:8765/kontroll.html) laster verktøyet i en skjult ramme og tegner alle maler, nivåer, signaturer og formater med eksempelinnholdet, med låste bildevalg og fast dato. Hver plakat får et fingeravtrykk av html-en og den beregnede stilen, så også endringer i CSS blir fanget.

1. Før du endrer koden: åpne siden, vent til den er ferdig, og trykk «Lagre som referanse».
2. Etter endringen: åpne siden igjen. Plakater som har endret seg, får gul ramme, og plakater med plassadvarsel får rød.
3. Kryss av for «Alle 25 hyttene» for full kontroll (tar et par minutter).

Referansen lagres i nettleseren du bruker. Det du har fylt inn i selve verktøyet, blir ikke rørt.

## Eksempelbilder

Når brukeren ikke har lastet opp eget foto, vises et eksempelbilde fra `assets/img/eksempler/`. Bildet trekkes tilfeldig ved hver åpning, aldri det samme to ganger på rad, og kan byttes med knappen «Nytt eksempelbilde». Skjemaet minner om å kreditere fotografen i teksten til innlegget.

Legge til et bilde: skaler det til 1620 px bredde (liggende) eller 2160 px høyde (stående) som JPEG, legg det i mappen, og legg til én linje i `EKSEMPELBILDER` i `js/konstanter.js` med filnavn, fotograf, om det er stående og fokuspunktet (`fokus: [x, y]`, motivets plass i prosent). Bare ekte foto som DNT har rettighetene til.

Fotografer i dag: Daniel Jacobsen og Marius Dalseg. To bilder fra den opprinnelige prototypen har ukjent fotograf.

Hyttebildene ligger i `assets/img/hytter/` med fotograf i `js/hytter.js`. De ble hentet fra UT.no 14. oktober 2026, tre per hytte, med bilde nr. 1 av hytta i landskapet. Bytt gjerne ut med bilder fra vertskapet eller fra Fotoweb.

Turforslagene til hyttene ligger som `turer` per hytte i `js/hytter.js`, med foto i `assets/img/hytter/turer/`. De ble hentet fra UT.no 15. oktober 2026: 67 turer, 2 til 3 per hytte, fra DNT-foreninger og turlag, med turens eget foto og fotograf. Turtips starter med turen som passer årstiden, og «Nytt turforslag» bytter tur.

## Fonter og bilder

Fontene ABC Social (Dinamo) og Whitman (Font Bureau) er lisensierte og skal bare brukes i DNTs egne flater. Eksempelbildene er ekte foto. Verktøyet skal ikke bruke KI-genererte bilder.
