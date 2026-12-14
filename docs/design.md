# Designbeslutninger i Turposten

Kort om det som ikke er opplagt fra koden. Leses ved behov.

## Størrelsestrinn

`TEKST` i `js/konstanter.js` har fire trinn. Trinn 0 er romsligst og trinn 3 tettest. Trinnet velges i `beregn()` slik:

| Antall synlige turer | Trinn |
|---|---|
| 1 til 4 | 0 |
| 5 | 1 |
| 6 | 2 |
| 7 eller flere | 3 |

Deretter justeres det: pluss ett trinn hvis noen tur har detaljer (turleder, varighet, gradering eller påmelding), minus ett i historie-format fordi det er mer plass. Trinnet klemmes alltid til 0 til 3. Fra 8. desember 2026 er dette bare startpunktet: får ikke listen plass under fotoet, prøves neste trinn til den får plass eller trinn 3 er nådd (se «Turkalender og program»). Til samme dag ga «Stort bilde» ett trinn ekstra med mer enn fire turer.

Fra 16. oktober 2026 er det man leser for å bli med, minst 30 px på alle trinn: sted 30, turmål 34 og klokkeslett 36 px. Turleder og lengde er 26 px. Før var minste tekst 24 px, men det blir bare ca. 8,7 px på en iPhone. Se «Tekst og plass» under.

## Maksgrenser

Turkalender og program har ingen maksgrense fra 8. desember 2026. Listen måles, og det som ikke får plass under fotoet, stoppes med «For mye til ett bilde». Flere punkter samme dag deler dag og tar mindre plass, så et antall sier ikke hva som får plass. Skjemaet tar åtte punkter i innlegg og historie (`MAKS_TURER`) og 20 i karusell.

Historikk: fra 16. oktober til 8. desember 2026 var grensen 6 og 7 (innlegg og historie) i «Bilde øverst» og 6 og 8 i «Stort bilde», og før det 8 og 8, og 7 og 8, med mindre tekst. Fram til 25. september 2026 fantes også et «Stort bilde» med beige flate under fotoet (5 og 7 turer) og «Stående til høyre» (7 og 8). De ble tatt ut for å gjøre valgene enklere. «Stort bilde» med listen i et hvitt kort over fotoet (før «Bilde som bakgrunn») ble tatt ut 8. desember 2026, se «Turkalender og program».

Formatet kvadrat (1080 × 1080) fantes fram til 14. september 2026, men ble tatt ut fordi innlegg og historie dekker behovet i Facebook og Instagram.

## «Stor tekst» er fjernet

Fram til 8. desember 2026 kunne turlag velge «Stor tekst». Det ganget tekstene med 1,12 (datofeltet i enkeltmalene med 1,08) og ga plass til én tur mindre, fordi alternativet var å krympe luften i designet. Valget ble tatt ut 8. desember 2026, og alle bruker nå størrelsene i `TEKST`. Et lagret valg av stor tekst leses ikke lenger.

## Tittel som tilpasser seg

Tittelen skal helst stå på én linje. `tilpassStorrelse()` i `js/maaling.js` måler tekstbredden med canvas og skalerer skriften ned i steg på 2 px: fra 92 til 56 px i heroen, innenfor bredden minus 56 px marg på hver side (og 300 px til Turbo når figuren vises). Får den fortsatt ikke plass på minste størrelse, brytes den. Overlinjen med turlagets navn og perioden («DNT BÆRUM   UKE 42, OKTOBER») ble borte 8. desember 2026. Navnet står i stempelet og perioden i merkelappen. Målingen krever at fontene er lastet, så plakaten rendres på nytt når `document.fonts.ready` løser seg.

Bakgrunnen er at en tittel over to linjer på 92 px kolliderte med ukelinjen nederst i heroen i «Bilde øverst» i innlegg. Ukelinjen ble borte 8. desember 2026, da perioden flyttet til merkelappen over tittelen.

## Båndet nederst

Nettadressen i det røde båndet er sekundær informasjon og settes i 30 px medium, altså under turmålene og klokkeslettene i hierarkiet (34 og 36 px før 16. oktober 2026, nå minst 34 og 36). Til venstre står DNT-logoen (`dnt-logo.png`) i en hvit sirkel på 48 px med logoen i 33 px. Den røde T-en ville ellers forsvinne mot det røde båndet. Fram til 25. september 2026 brukte båndet en egen hvit T (`dnt-t-ikon.png`) som var smalere enn T-en i logoen, bredde delt på høyde 0,75 mot 0,93, og som derfor så ut som en annen logo.

## Hvitt kort (fjernet)

Kortet i «Stort bilde» var hvitt, med avkryssingen «Gjennomskinnelig kort» som satte det til 88 % hvitt. Frostet glass var utelukket fordi html2canvas ikke støtter uskarphetsfilter. Kortet og avkryssingen ble fjernet med «Stort bilde» 8. desember 2026.

## Stempel og bånd

Det røde båndet med nettadresse nederst er valgfritt og av som standard fra 14. september 2026, fordi bildet gjør seg best i sosiale medier uten ekstra avsenderelementer. Når båndet er av, faller høyden 88 px bort, og listen og flatene i arrangement og turtips fyller ned til kanten. Nettadressefeltet i skjemaet vises bare når båndet er på.

Avsenderen står i stempelet (logo, navn og høyde over havet), som er på som standard. Den runde T-en i hvit sirkel oppe til høyre i fotoet var valgfri i turkalender og program til 8. desember 2026. Den gikk ut av «Bilde øverst» da stempelet kom dit, og helt ut da «Stort bilde» ble fjernet. Avkryssingen «Vis DNT-logo i bildet» finnes ikke lenger.

## Turbo

Barnas Turlags maskot kan slås på med «Vis Turbo». Figuren er «Turbo med stor sekk» som transparent PNG (`assets/img/turbo.png`, 640 px høy), og står alltid i tillegg til DNT-logoen. Plassering: nede til høyre i fotoet i turkalender og program (der merkelappen og tittelen får 300 px mindre bredde), og 24 px over det røde båndet nede til høyre i arrangement og turtips (over bunnkanten når båndet er av), der innholdet får høyre-padding så teksten ikke går under figuren. Størrelse 200 px.

## Eksempelbilder

Når ingen laster opp eget bilde vises et eksempelbilde fra `assets/img/eksempler/`. Ved hver åpning trekkes ett liggende og ett stående bilde tilfeldig. Forrige trekk huskes i nettleseren (`dnt-ukens-turer-eksempel`) og unngås, så det aldri blir samme bilde to ganger på rad. Knappen «Nytt eksempelbilde» trekker på nytt.

Hvilket av de to som vises avgjøres av fotoflatens proporsjoner: liggende hvis flaten er bredere enn 1,15:1, ellers stående. Eget bilde brukes alltid uansett flate. Bildene er eksempler, ikke et utvalg å velge fra, og skal helst byttes ut med turlagets eget foto.

Plakaten viser ingen fotokreditering. I stedet minner skjemaet om å kreditere fotografen i teksten til innlegget, med navnet fra `EKSEMPELBILDER`. To bilder fra prototypen (skog-liggende, sti-staaende) har ukjent fotograf.

## Farger

**Fra 8. desember 2026 gjelder DNT-profilen** (skillen `dnt-profil`, Brand Book 2.0). Daniel avklarte det etter en faglig gjennomgang av designet, som pekte på at Turposten brukte en annen rød enn profilen og blandet den med sesongfarger fra profilens palett.

- **DNT Rød er `#D82D20`** (`--dnt-rod`, PMS 1797, C0 M95 Y100 K10). Fra 8. til 11. desember 2026 var den `#D6001C`, etter skillen `dnt-profil`. Daniel sendte merkevarehåndboken og logofilene 11. desember 2026, og fire kilder sier `#D82D20`: profilhåndboken 2025, fargespesifikasjonen for logoen, Brand Book 2.0 og logoen på dnt.no. `#D6001C` står bare i skillen, uten kilde, så den ble byttet tilbake. Byttet gjaldt 235 av 293 plakater i kontrollen, alle unntatt dem uten rødt (postkortsignaturen «Stor»). Ingen plassadvarsler. Hvit tekst på den røde har kontrast 4,9:1 (5,4:1 med `#D6001C`), fortsatt over 4,5:1. Hoverfargen på hovedknappen (`--rod-hover`) er den røde 16 % mørkere, `#B52418`.
- **Ikke avklart:** `--ny-lys-gronn` (#EDF2E4) og `--ny-beige` (#F8F2E4) er hentet fra skillen. Brand Book 2.0 har lys grønn `#E9F2D9` og lys beige `#FFF7E9`. De er ikke byttet.
- **Delvis avklart:** `--beige` (#F2E6D0) og `--beige-mork` (#E8D7B6) står ikke i profilen. Fra 8. desember 2026 er de ute av turkalender og program (skisse A): listen står på `--beige-lys` med en tynn sort strek mellom dagene (og hvite datofelt til 14. desember 2026). Samme dag gikk `--beige` ut av skjemaet, som fikk `--beige-lys` som sidebakgrunn og knappefarge (se «Skjemaet»). Den brukes nå bare på kontrollsiden. `--beige-mork` brukes bare i karusellens listesider (ikonsirklene i «Godt å vite», og datofeltene på hvite blokker til 14. desember 2026), og blir stående der til Daniel har sagt om listesidene skal få samme radstil.
- **Logoen** er uendret. T-en i `dnt-logo.png` er målt til omtrent `#D21D10` (8. desember 2026), og så derfor mer oransje ut enn `#D6001C` ved siden av en rød merkelapp. Mot `#D82D20` er avviket mindre. `Rund_T.png` i profilen har samme røde (`#D31D10`) og samme T: 1 % av flaten er ulik når de legges oppå hverandre. Avviket ligger altså i logofilene, ikke i Turposten. Logofilene i DNTs logomappe har heller ikke én rød: SVG-ene av hovedlogoen har `#D32210`, og fargespesifikasjonen sier R216 G45 B32.

Historikk: Eier valgte 10. september 2026 å gå tilbake til den tidligere brandbooken etter en runde med den nye, flate paletten, fordi det så bedre ut. Tabellen under viser tokens slik de brukes i plakaten nå.

**Farger i plakaten:**

| Bruk i plakaten | Token | HEX |
|---|---|---|
| Datoen (dagstallet i listene, datolinjen og streken i Plakat), merkelapp, påmelding, bånd nederst (klokkeslett til 16. oktober 2026) | `--dnt-rod` | #D82D20 |
| Plakatbakgrunn, listen i turkalender og program, sidebakgrunn, knapper og bokser i skjemaet | `--beige-lys` | #F8F2E4 |
| Bare kontrollsiden (knapper og sidebakgrunn i skjemaet og annenhver rad til 8. desember 2026) | `--beige` | #F2E6D0 |
| Ikonsirklene i «Godt å vite» i karusellen | `--beige-mork` | #E8D7B6 |
| Annenhver blokk i karusellen, stempel, logo-sirkel i båndet, datoen på foto | `--hvit` | #FFFFFF |
| Tekst, aktiv knapp | `--sort` | #0F0F0F |

Tonerekkene for rød, grønn, blå, gul og oransje (`--rod-2`, `--gronn-3` osv.) og `--beige-hvit` ligger i tokens for senere bruk.

**Profilens palett (gjelder for nye elementer):** `--ny-dnt-rod` #D82D20, `--ny-lys-rod` #FFC8C3, `--ny-lys-gronn` #EDF2E4, `--ny-mork-gronn` #597E61, `--ny-bla` #C5DCEA, `--ny-gul` #FFF097, `--ny-oransje` #FFB674, `--ny-beige` #F8F2E4.

Prototypen fra Claude Design brukte tonene #FFF7E9, #F2EDE3, #E8DFCC og #E7E3DA, som ikke står i noen av palettene. De er erstattet med nærmeste tone fra brandbooken.

Graderingsfargene i `GRAD` (Enkel grønn `#2E6B3E`, Middels blå `#316095`, Krevende DNT rød, Ekspert sort) følger DNTs graderingsstandard for turer og skal gjenkjennes som gradering, ikke som merkevarefarger.

## Fonter

Display-fonten er Whitman fra Font Bureau, fra 25. september 2026. Den erstattet Romek. Daniel bekreftet 8. desember 2026 at Whitman skal brukes i stedet for Romek, og at Romek bare er for Fjell & Vidde. Skillen `dnt-profil` sier fortsatt Romek, og følges ikke på dette punktet. Bare to filer brukes: `Whitman-RomanLF.ttf` (400) og `Whitman-BoldLF.ttf` (700). LF betyr linjetall, så tall i en tittel («Turer i 2026») står på linje. Med gammeldagse tall (OsF) ville sifrene hoppet opp og ned. Fra 28. september 2026 brukes Whitman bare i titler, ikke i datofeltene. Whitman har ingen Light-vekt, så vekt 300 faller tilbake til Roman. Resten av Whitman-filene (Italic, SmallCaps og OsF) ligger utenfor repoet i `original/`.

Titlene har sporing −0,02 em. Romek hadde −0,03 em, men Whitman er en tekstserif som blir for tett med det. Verdien står i `TITTELSPORING` i `js/konstanter.js` og som `letter-spacing` på alle titler som måles: `.p-tittel`, `.a-tittel`, `.m-tittel`, `.s-navn` og `.k-tittel`. De må være like, ellers regner `tilpassStorrelse()` feil bredde.

## Arrangementsmalen

Lagt til 11. september 2026. Ett arrangement (tur, kurs eller dugnad) i to oppsett og to formater, innlegg og historie.

- **Oppsett:** «Stort foto» (foto fyller flaten, tekst i hvitt nederst) og «Foto og tekstfelt» (foto øverst, tekst på lys beige). Fra 14. oktober 2026 er de erstattet av tekstnivåene Merkelapp og Plakat, se «Turposten» under.
- **Fjernet 28. september 2026:** formatet liggende (1920 × 1080) og oppsettet «Uten foto», for å gjøre valgene enklere. Lagrede valg av dem faller tilbake til innlegg og «Stort foto».
- **Faste elementer:** datofelt med rødt dagbånd, stor dato og måned (`.a-chip`, erstattet av datolinjen 14. desember 2026, se «Dato uten boks»), tittel i Whitman Bold som skaleres ned til én linje og brytes først under minste størrelse, undertittel, informasjon som etikett og verdi i to kolonner (`ARR_INFO` styrer rekkefølgen), kort tekst på maks 180 tegn, og det røde båndet med nettadresse. Fra 8. desember 2026 står informasjonen som opptil fire fakta med ikon, se «Plakat med stempel og fakta med ikon» under.
- **Typene** bestemmer bare hvilke valgfrie felt som vises: tur har «Passer for» og «Påmelding», kurs har i tillegg «Pris» og «Påmeldingsfrist», dugnad har «Ta med» og «Servering». Felt som ikke hører til typen skjules i plakaten selv om de har innhold, så et bytte av type ikke sletter noe.
- **Størrelser:** tittel opptil 104 px, brødtekst 30 px.
- **Plass:** i stedet for maksgrenser måler `sjekkPlass()` om innholdet flyter over etter rendering, og skjemaet advarer. Tekstfeltet er begrenset til 180 tegn for å holde plakaten lesbar.

## Turtips

Lagt til 25. september 2026. Ett turmål, i innlegg og historie, med de samme to fotooppsettene som arrangement: «Stort foto» og «Foto og tekstfelt». Koden deles med arrangement i `beregnEnkelt()` og `MALER_ARR`.

- **Over tittelen** står en rød merkelapp med ordet TURTIPS over tittelen (`.a-merke`). Tittelen får derfor hele bredden også i «Foto og tekstfelt».
- **Fakta** (`TIPS_INFO`, i denne rekkefølgen): lengde, varighet, gradering, start, kollektivt, passer for, underveis (hytte eller rasteplass) og beste tid. Tomme felt vises ikke. Fra 8. desember 2026 viser Plakat de fire første med ikon, med lengde og varighet på samme linje.
- **Gradering** vises som en prikk i graderingsfargen foran ordet. I Plakat står prikken i den hvite sirkelen der ikonet ellers står (`.a-grad`). På foto får den hvit kant (`.m-prikk`), så også blå og svart syns mot mørk bakgrunn.
- **Eksempelinnholdet** (Sognsvann rundt) viser fire fakta. Med seks fakta, altså tre rader, flyter «Foto og tekstfelt» i innlegg med stor tekst over med 20 px. Det er greit når brukeren selv fyller inn mye, for `sjekkPlass()` sier fra, men standardinnholdet skal aldri gi advarsel.

## Datofeltene

Datofeltene gikk ut av bildene 14. desember 2026, se «Dato uten boks» nederst. Dette avsnittet beskriver dem slik de var. Skjemaet har fortsatt et lite datofelt i turradene (`.turrad__dato`).

Strammet opp 28. september 2026, etter at Daniel valgte variant B blant fire skisser.

- **Arrangement** (`.a-chip`): 184 px. Dagsnavnet står i rødt bånd i 24 px ABC Social Extended Bold med sporing 0,08 em. Tallet er 70 px ABC Social Extended Bold med linjehøyde 0,8. Måneden er 24 px ABC Social Medium med sporing 0,06 em, og en negativ høyremarg på 0,06 em så ordet står midt i feltet.
- **Turkalender** (`.p-chip`): feltstørrelsene i `TEKST` var uendret 28. september, så radhøyder og maksgrenser sto som før. Dagsnavnet var minst 24 px på alle trinn, og tallet er ABC Social Extended Bold, omtrent 5 % større enn Whitman-tallet var. Fra 16. oktober 2026 er feltet 104 til 124 px og dagsnavnet 26 px, se «Tekst og plass». Fra 8. desember 2026 er feltet hvitt og står én gang per dag.
- **Hvorfor:** Før var feltet 168 px med måneden i 20 px. «SEPTEMBER» gikk nesten ut til kantene, og det var 21 px luft over tallet mot 8 px under måneden. Måneden og turkalenderens dagsnavn (20 til 22 px) var under minstegrensen på 24 px. Whitman-tallet så lett og boklig ut i et lite ikon med sans rundt.
- **Plass:** Med 184 px har det lengste månedsnavnet (september) minst 14 px luft til kanten. Det lengste dagsnavnet (torsdag) har minst 24 px.
- **Balanse:** Linjehøyde 0,8 på tallet og 6 px ekstra luft nederst (2 px i turkalenderen) gjør at tallblokken står optisk midt under båndet.

## Turposten (14. oktober 2026)

Verktøyet ble utvidet til de 25 betjente hyttene og fikk navnet Turposten. Bakgrunnen er en kartlegging av hva hyttene poster i egne kanaler: mest ekte foto, karuseller og reels, der teksten til innlegget bærer budskapet. Designede plakater var unntaket, blant annet en KI-generert påskeplakat. Verktøyet skal derfor dytte mot foto først og lite tekst. Skissene ligger i Claude Design (lenke i `CLAUDE.md`).

- **Avsender først.** Brukeren velger turlag eller betjent hytte, og deretter hva innlegget skal fortelle. Hver avsender ser bare sine maler (`MALVALG`). Hyttelenken `?hytte=<id>` velger hytta og starter i Sesong og booking, fordi det var den vanligste posttypen.
- **Tre tekstnivåer.** Postkort (bare signatur), Merkelapp (standard) og Plakat (all informasjon, fra 8. desember 2026 opptil fire fakta med ikon). Merkelapp viser merkelapp, tittel, dato (til 14. desember 2026 merkelapp eller datofelt), undertittel og opptil to fakta med ikon. Kort tekst, meny og flere fakta vises bare i Plakat. En gul tips-boks minner om at teksten til innlegget kan bære mye av teksten. I skjemaet heter nivåene «Bare bilde», «Bilde med tittel» og «Bilde og tekst» fra 8. desember 2026 (se «Skjemaet»).
- **Tittel på foto** kan gå over to linjer: først én linje ned til 96 px, ellers to linjer fra 112 px og ned til 64 px, med balansert linjeskift så «15. oktober» ikke deles.
- **Stempelet** (hvitt kort med logo, navn og høyde over havet) står øverst til venstre i Merkelapp, eller nederst når teksten står øverst. Fra 8. desember 2026 står det også på fotoet i Plakat, turkalender og program. Det er den eneste logoen i de organiske innleggene. Den frittstående T-en i hvit sirkel ble droppet for enkeltmalene etter gjennomgang av skissene.
- **Postkortsignaturer.** A: «Hilsen fra» over navnet stort i Whitman, rett på fotoet (standard). B: stempelet med logo. C: fotoet med lys kant og signaturen under, som et postkort. Alle kan velges.
- **Variasjon.** Merkelappen kan være rød eller ha sesongfarge fra den nye paletten: vinter `--ny-bla`, påske `--ny-gul`, sommer `--ny-mork-gronn` (hvit tekst) og høst `--ny-oransje`. «Ny variant» (het «Prøv en annen variant» til 8. desember 2026) velger en ny kombinasjon av farge og plassering (nederst, øverst, midtstilt) i Merkelapp, neste signatur i Postkort, og neste farge i Plakat. Kalenderne byttet oppsett til 8. desember 2026. Nå bytter de farge på merkelappen, som Plakat.
- **Historie.** Instagram legger knapper over toppen og bunnen, så stempelet står 210 px ned og teksten 340 px over bunnen.
- **Målform.** Først fulgte faste ord og eksempeltekst hyttas målform. Valget ble tatt ut 15. oktober 2026, se «Justeringer 15. oktober 2026».
- **Forslag til posttekst.** To varianter per mal, på bokmål, med fotograf og @dntoslo for hyttene. Ingen utropstegn, ingen emoji.
- **Program** bruker turkalenderens mal og regler, med egen liste, tittel og periode, og hyttas navn i stempelet.
- **Hyttebildene** er tre per hytte fra UT.no. Fra 16. oktober 2026 er de 2400 px på lengste side der originalen tillater det (se «Bildekvalitet»). Noen er bare 1200 px og kan bli myke i Historie.

## Karusell (15. oktober 2026)

Kartleggingen viste at hyttene bruker karuseller mye, og påskeprogrammet til Geiterygghytta var for langt for ett bilde. Karusell er derfor et eget format for turkalender og program, i innleggsformat 1080 × 1350.

- **Forsiden** er bygget som Merkelapp: foto over hele flaten, stempelet, perioden i merkelappen («PÅSKEN 2027»), tittelen og «Bla videre» nede til høyre. Undertittel er valgfri. Farge og plassering varieres med «Ny variant».
- **Listesidene** har logo og navn øverst, sidetall («2 / 4»), tittelen i Whitman og én blokk per dag: dagsnavn og dato (i datofelt med dagbånd til 14. desember 2026), og under hverandre klokkeslett (rødt til 16. oktober 2026, nå sort), aktivitet og sted. Punkter med samme dag og dato etter hverandre samles i én blokk. Blokkene veksler mellom hvit og lys beige, som turkalenderen gjorde til 8. desember 2026.
- **Fordelingen** måles, ikke regnes ut: alle dagene rendres i et skjult element med samme stiler, og så fylles hver side til det ikke er plass til neste dag. Fra 8. desember 2026 fordeles dagene jevnt når antallet sider er kjent: `delOppBlokker()` finner den laveste sidehøyden som gir like mange sider (`pakk()`), så siste side ikke blir stående nesten tom. Fem dager med to punkter hver gir 3 og 2 i stedet for 4 og 1, og ni gir 3, 3 og 3 i stedet for 4, 4 og 1. 48 px luft nederst. En dag deles aldri på to bilder. Er én dag høyere enn en hel side, sier skjemaet fra.
- **«Godt å vite»** er siste side når feltet er fylt ut: et annet foto av hytta øverst (540 px), tittel og opptil fem punkter med ikon i beige sirkel. Ikonet velges ut fra ordene i linjen (`ikonFor()`), med i-ikon når ingenting passer.
- **Nedlasting.** Bildene lages ett for ett fra forhåndsvisningen, så de blir identiske med det man ser. Datamaskin: lastes ned etter hverandre, og nettleseren kan spørre om lov til flere filer. Mobil med delingsark: første trykk lager bildene, andre trykk åpner delingsarket, fordi delingsarket krever et ferskt trykk. Filnavnene er nummerert i rekkefølgen de skal lastes opp.
- **Posttekst** får linjen «Bla gjennom bildene for hele programmet», og begge fotografene når forsiden og «Godt å vite» har ulike bilder.

## Justeringer 15. oktober 2026

- **Bare bokmål.** Valget mellom bokmål og nynorsk er tatt ut. Eksempeltekst, faste ord og forslaget til posttekst er på bokmål. Den som vil skrive nynorsk, gjør det i feltene.
- **Bare normal tekst for hyttene.** «Stor tekst» er for turlag med mange seniorer. Hyttene får ikke valget, og plakaten bruker alltid normal størrelse. Valget ble fjernet for alle 8. desember 2026.
- **Ingen midtprikk som skilletegn.** Den tynne prikken (·) mellom høyde og område, i perioden og i lengde og varighet virket KI-generert. Nå står det «1405 moh i Jotunheimen» (eller «på Hardangervidda», «Ved Oslofjorden»), «UKE 42, OKTOBER» (ikke «I», som ser ut som en strek i versaler med sporing), «3,3 km, 1 time» og luft mellom navn og periode i overlinjen.
- **Postkort C med lange titler.** Signaturen med lys kant ble laget for hyttenavn med høyde og område til høyre. I Turtips og Sesong står tittelen og undertittelen der, og de kolliderte. Nå måles begge: får de ikke plass side om side med navnet i minst 72 px, står undertittelen under navnet, og navnet får hele bredden (900 px, ned til 56 px, ellers to linjer). En test av alle hytter, maler, nivåer, signaturer, formater, varianter og karusellsider fant ingen kollisjoner etterpå.
- **Vinterbilder til påske.** Hyttebildene er merket vinter, sommer eller inne. Handler innlegget om påske, vinter eller ski, brukes et vinterbilde. Handler det om sommer eller fiske, brukes et sommerbilde. Sju hytter som er åpne i påsken, manglet vinterbilde og fikk ett fra UT.no.

## Myke skygger (16. oktober 2026)

Skyggen bak tekst på foto gikk i rette linjer med få stopp. I Merkelapp gikk den fra ingenting midt i bildet til 84 % mørkt nederst, og la et jevnt slør over hele nedre halvdel. Skissen ligger i `original/skisser-skygger/myke-skygger.html` (ignorert av git), med Merkelapp (teksten nederst og øverst), Postkort Stor og «Bilde øverst» på et lyst snøbilde, et lyst sommerbilde og et mørkt bilde. Daniel valgte «Myk».

- **Myk kurve.** `.m-scrim--nede`, `.m-scrim--oppe` og `.s-scrim` følger en cosinuskurve inn og ut med ni stopp per overgang, og har samme mørke ytterst som før. Midten av fotoet blir lysere, så folk og hytter står klarere, og mørket samles der teksten står. «Myk og lysere» (omtrent 12 % mindre mørke) ble valgt bort fordi teksten sto svakere på snø. `.p-scrim--topp` hadde samme kurve til 8. desember 2026, da turkalender og program gikk over til `.m-scrim--nede`.
- **Uendret:** `.a-scrim--topp` (Plakat) og `.s-avsender-scrim`. De var ikke med i skissen. `.a-scrim--topp` ble slettet 8. desember 2026, da stempelet erstattet den hvite overlinjen i Plakat. `.p-scrim--bakgrunn` var også uendret, og ble slettet med «Stort bilde» 8. desember 2026.
- **Eksport.** html2canvas tegner overgangene med mange stopp likt som nettleseren. Sjekket med eksport av Merkelapp på snøbildet.
- Verdiene er regnet ut, ikke skrevet for hånd. Skal de endres, bør de regnes ut på nytt med samme kurve, så overgangen forblir myk.

## Kodestruktur (16. oktober 2026)

Fase 5 av gjennomgangen. `js/app.js` var én funksjon på 2800 linjer. Nå er den delt i ES-moduler uten byggesteg, og plakatene er bevist like før og etter.

- **Kontrollside først.** `kontroll.html` laster verktøyet i en skjult ramme (`srcdoc`), med `Math.random` låst til et fast frø, datoen låst til 16. oktober 2026 og lagringen i minnet. Den trykker seg gjennom alle valgene og lager et fingeravtrykk av hver plakat: variablene på `#plakat` sortert, html-en og den beregnede stilen til hvert element (farger, skygger, størrelser og plassering), så også endringer i CSS blir fanget. Den første utgaven så bare på html og variabler, og fanget ikke de myke skyggene. Referansen lagres derfor under en ny nøkkel (`turposten-kontroll-referanse-2`). Med alle 25 hyttene er det 2782 plakater. Referansen ble lagret før endringene, og felttabellen og modulene ga 0 endrede plakater.
- **Felttabell.** `FELT` i `js/lagring.js` beskriver alt som lagres, med type og gyldige verdier. `lagre()` og `hent()` leser den. Turrader og utsnitt sjekkes felt for felt (`hentTur()`, `hentUtsnitt()`), og gamle verdier flyttes i `flyttGamle()`. Et tall i et turmål eller en ødelagt lagring stopper ikke lenger oppstarten.
- **Delingen** ble gjort med et skript som tildelte hver del av filen en modul, fant navnene hver modul bruker fra de andre og lagde `import` og `export`. Etterpå ble det sjekket at alle 2542 kodelinjer og 216 deklarasjoner er de samme som før. Bare det andre moduler bruker, er eksportert.
- **Regler som følger av modulene.** En importert variabel kan ikke endres fra en annen modul. Derfor eies `vanligStatus` av `skjema.js`, `apenTur` endres med `settApenTur()`, og fontmålingen nullstilles med `fonterErKlare()`. `konstanter.js` importerer ingenting, så den er ferdig før alle andre. Kode som kjører med en gang en modul lastes (ikke inne i en funksjon), kan bare bruke konstanter og egne navn.
- **Samlet kode.** Det som sto flere steder, har én funksjon: båndhøyden (`bandHoyde()`), plassen til tittel på foto (`tittelPaaFoto()`), merkelappens variabler for enkeltmalene og karusellens forside (`merkelappVars()`), merkelappfargen (`valgtFarge()`), fotografene (`fotograferFor()`), «etikett: verdi» i posteteksten og tekstfeltene i innholdet (`tekstFra()`). `malRad()` mistet to parametere som alltid hadde samme verdi (slettet med «Stort bilde» 8. desember 2026). Kontrollsiden viste 0 endrede plakater.
- **Versjonsnummer.** Modulene lastes gjennom et importkart i `index.html`, der hver fil har `?v=` med samme nummer, som CSS-filene og `hytter.js`. Ett nytt nummer gir et samlet sett nye filer, så nettleseren ikke blander gamle og nye moduler i de ti minuttene Pages ber den huske filene.

## Tekst og plass (16. oktober 2026)

Fase 4 av gjennomgangen. Skissene ligger i `original/skisser-fase4/tekst-og-plass.html` (ignorert av git), og Daniel valgte forslaget på alle punkter.

- **Lesekritisk tekst minst 30 px.** 1080 px vises på 390 px i feeden på en iPhone, så 24 px blir ca. 8,7 px. Med 8 turer var turmål 26 px, sted og detaljer 24 px og klokkeslett 28 px. Nå er sted 30, turmål 34 og klokkeslett 36 px på alle trinn (`TEKST`), datofeltets dagsnavn 26 px og turleder og lengde 26 px. Karusellens listesider har aktivitet 36, sted 30 og klokkeslett 34 px. Etiketter, overlinjer, stempel, sidetall og datofeltene i enkeltmalene kan fortsatt være 24 px. Ingen tekst er under 24 px (etikettene i Plakat var 22 px og er rettet).
- **Færre turer per bilde.** (Erstattet av målingene fra 8. desember 2026, se «Turkalender og program».) Grensene er målt med tre lister: eksempelturene, åtte turmål som alle går over to linjer, og eksempelturene med turleder og lengde på alle. «Bilde øverst» får plass til 6 i innlegg og 7 i historie (6 når alle har turleder og lengde). I «Stort bilde» kan kortet teknisk ta 8 turer i innlegg, men da er nesten hele fotoet dekket. Grensen er satt der kortet starter omtrent en tredjedel ned: 6 turer (kortet på 445 til 506 av 1350 px) og 8 i historie (753 til 811 av 1920 px). Flere turer går til Karusell. `sjekkListe()` sier fra om radene likevel renner over, eller om kortet når opp i tittelen.
- **Fotoet i turkalender og program vokser.** (Minstehøyden er 390 og 640 px fra 8. desember 2026.) Radene har naturlig høyde med fast luft (`luft` i `TEKST`, `--rad-luft`), og fotoet tar resten, men aldri mindre enn 330 px (780 i historie). Radenes høyde måles i det skjulte måleelementet (`maalHoyde()`) før plakaten bygges, fordi utsnittet regnes ut i px for fotoflaten. Med eksempelturene (4) er fotoet 608 px i stedet for 330, og med 5 programpunkter 500 px.
- **Fotoet i Plakat vokser.** Innholdet står rett under fotoet med 56 px luft over og 72 under (340 i historie, der Instagram legger knapper), og fotoet tar resten. Med lang tekst krymper fotoet, men aldri under 540 px i innlegg og 840 i historie. Før var det fast 620 og 1080. Grensen er satt så det lengste turforslaget fra UT.no (Nordstedalseter) får plass uten advarsel.
- **Klokkeslett i sort.** Rødt brukes bare på dagsfeltet, så det blir ett tydelig signal.
- **Avsender på Postkort-nivået.** Når Sesong, Arrangement, Turtips eller Meny står på Postkort-nivå, står avsenderens navn som overlinje øverst (`.s-avsender`), som Plakat hadde til 8. desember 2026, med en svak skygge mot lys himmel. I historie står den 210 px ned, under Instagrams knapper. I «Med kant» står den inne i fotoet. Postkort-malen har navnet i signaturen og får ingen overlinje.
- **Eksempeltittel uten dato.** «Booking åpner 15. oktober» sto ved siden av datofeltet «TORSDAG 15 OKTOBER» i Plakat. Nå er eksempeltittelen «Booking åpner». I Merkelapp og Postkort står merkelappen der datofeltet ellers ville stått, så datoen blir undertittel når undertittelen er tom (`underEllerDato()`). Plakat fikk samme regel 8. desember 2026. Fra 14. desember 2026 gjelder regelen bare Postkort, se «Dato uten boks». Posteteksten for Sesong får datoen etter tittelen når den ikke står der: «Booking åpner torsdag 15. oktober.»
- **Testet** med alle 25 hyttene (Sesong med alle typer, Meny, Arrangement og Program) og alle 67 turforslagene, i innlegg og historie, på alle nivåer og signaturer: ingen plassadvarsler. Eksporten er lik forhåndsvisningen.

## Gjennomgang 16. oktober 2026

En gjennomgang av design, foto, kode og brukervennlighet. Første runde er feilrettinger som ikke endrer hvordan plakatene ser ut.

- **Turlagsfeltet er tomt som standard.** Før sto instruksjonen «Fyll inn turlag» som verdi, og den havnet i overlinjen og filnavnet. Nå står det en plassholder i feltet, og overlinjen utelates til navnet er fylt inn. Lagret «Fyll inn turlag» blir tomt.
- **Fokus og kontrast i skjemaet.** Alt som kan nås med tastatur har synlig fokus (rød ring, eller rød kant på tekstfelt). Etiketter og hjelpetekst er minst 0,6 sort, som gir over 4,5:1. Bildeopplastingen kan åpnes med tastatur. Feltene i turlisten er 16 px, så iPhone ikke zoomer inn.
- **Valg uten virkning skjules.** Tekststørrelse vises ikke på Postkort-nivået, og «Detaljer i bildet» vises ikke for postkortet med lys kant (C), som verken har bånd eller Turbo.
- **Deling av lenken.** Open Graph-tagger gir bilde og tekst når lenken (også `?hytte=`) deles i Messenger og e-post. Bildet er Leirvassbu, tatt av Daniel Jacobsen.
- **Ytelse.** `beregn()` kjøres én gang per render og deles av skjemaet og plakaten. Skriving, glidere og draging i bildet samles til én render per skjermbilde (`oppdaterSnart()`). Egne bilder er objektadresser (`blob:`), ikke data-URL.
- **Fargetokens i plakaten** kan ikke være `color-mix()`, fordi html2canvas 1.4.1 ikke forstår det. Derfor har plakaten egne hex- og rgba-verdier, og `--foto-bakgrunn` er hex.

Resten av funnene (mobilflyt, fokuspunkt og oppløsning i bildene, tekststørrelser, kodestruktur) er anbefalinger som tas én og én. Bildene er tatt i «Bildekvalitet» under.

## Turkalender og program (8. desember 2026)

To grep etter den faglige gjennomgangen av designet. Gjennomgangen pekte på at Turposten hadde to formspråk: «foto først» fra 14. oktober (stempel, merkelapp og stor tittel på fotoet) og den opprinnelige turkalenderen (rader, sebrastriper, små versaler og ingen avsender). Skissene ligger i `original/skisser-des2026/plakatene.html` (ignorert av git), og Daniel valgte A og B.

### A. Stempel, merkelapp og grupperte dager

Gjaldt oppsettet som het «Bilde øverst», og som nå er det eneste.

- **Fotoet** har stempelet øverst til venstre (`malStempel()`, 210 px ned i historie), perioden i merkelapp over tittelen (`malHeroTekst()`) og skyggen fra Merkelapp (`.m-scrim--nede`). Før sto navnet og perioden i 24 px versaler, det minste i bildet, selv om perioden avgjør om innlegget angår meg og avsenderen om jeg stoler på det. Merkelappen følger fargevalget (`valgtFarge()`), og fargevelgeren er felles med karusellen (`#farge-felt`).
- **Dagene er gruppert** (`malDager()`, `grupperDager()` i `js/hjelpere.js`, som karusellen også bruker). Punkter etter hverandre med samme dag og dato deler datofelt. Før sto «TIR 15» to ganger. Hver dag har dagen til venstre (hvitt datofelt til 14. desember 2026, nå dagsnavn og rødt tall uten boks) og punktene til høyre: klokkeslett først, så turmål, sted og detaljer. Klokkeslettet sto til høyre før, og til venstre i karusellen. Har ingen punkter klokkeslett, faller kolonnen bort.
- **Én radstil.** Listen står på `--beige-lys` med en tynn strek (2 px, 10 % sort) mellom dagene. Sebrastripene og de to beigetonene utenfor profilen er borte herfra.
- **Ingen maksgrense.** `beregnTurkalender()` måler stempelet, merkelappen med tittelen og listen (`maalHoyde()`). Fotoet får resten, men minst 390 px i innlegg og 640 px i historie, og aldri mindre enn at stempelet, 24 px luft og teksten får plass. Får ikke listen plass, prøves neste tekstrinn. Får den ikke plass på trinn 3, er `forMange` sann: skjemaet sier «får ikke plass i ett bilde» og lagreknappen «For mye til ett bilde». `sjekkListe()` måler det samme etter rendering som sikkerhetsnett.
- **Historie.** Listen slutter 340 px over bunnen, der Instagram legger knappene. Før sto de nederste radene bak dem. Er listen tom, står tittelen 340 px over bunnen.
- **Den runde T-en** vises ikke. Stempelet bærer logoen, og to logoer i samme bilde er én for mye. Slås stempelet av, eller mangler turlagets navn, står bildet uten avsender.
- **Målt** med turlag i innlegg og historie. Eksempelturene (4 punkter på 3 dager) gir foto på omtrent 650 px i innlegg og 920 px i historie. Seks turer på hver sin dag med turmål over to linjer får plass i begge formater (foto 396 og 654 px), også med alle detaljer på alle (409 og 667 px). Sju dager får ikke plass i noen av dem. Historie tok sju før, men da sto de nederste bak Instagrams knapper. Åtte punkter på fire dager får plass (475 og 697 px) og åtte på tre dager (498 og 726 px), der grensen før var seks. Åtte lange punkter på fire dager får ikke plass. Fem dager med turmål over to linjer og alle detaljer på alle mangler 13 px i innlegg og 5 px i historie, fire får plass.
- **Kontroll.** 280 bilder og ingen plassadvarsler. Åtte var reelt endret: de sju i «Bilde øverst» og én karusellside som følge av jevn fordeling. Eksporten med html2canvas er sammenlignet med forhåndsvisningen for turkalender i innlegg og program i historie med Turbo og bånd, og er lik.
- **Ikke gjort:** karusellens listesider har fortsatt vekslende blokker. De var ikke med i skissen. Datofeltene der, med `--beige-mork` på hvite blokker, gikk ut 14. desember 2026.

### B. «Stort bilde» er tatt ut

«Stort bilde» la listen i et hvitt kort over fotoet. Kortet dekket omtrent halve flaten med fem rader og mer med seks, og motivet havnet bak det.

- **Hvorfor ikke flytte motivet.** Første forslag var å legge fokuspunktet midt i det som er synlig over kortet. Det går ikke: et stående bilde i 3:4 er bare 90 px høyere enn flaten i innlegg, og et liggende bilde har ingenting å gå på i høyden. Alle de 29 eksempelbildene til turlagene har fokuspunktet mellom 40 og 75 % ned i bildet, altså bak eller rett over kortet. Alternativet, å beholde oppsettet for opptil tre punkter med varsel, ble valgt bort.
- **Ett oppsett.** Turkalender og program har bare foto øverst og listen under (`malKalender()`). Valget «Bildeoppsett», «Gjennomskinnelig kort» og «Vis DNT-logo i bildet» er borte fra skjemaet, og `oppsett`, `kortGlass` og `visLogo` lagres ikke lenger. Et lagret «Stort bilde» blir listen under fotoet. En hjelpetekst under listen sier at det som skjer samme dag, samles under én dato, og at en lang liste kan lages som karusell.
- **Variasjon.** «Ny variant» bytter farge på merkelappen i fast rekkefølge (rød, vinter, påske, sommer, høst), som i Plakat. Før byttet den mellom de to oppsettene.
- **Ryddet.** `MALER.bakgrunn`, `malRad()`, `malLogo()`, `OPPSETT`, de mindre størrelsene i `TEKST` (`chipSmal`, `datoSmal`, `titleSmal`) og stilene for kortet, overlinjen, den runde logoen og `.p-scrim--bakgrunn` er slettet. `data-oppsett="topp"` står igjen på plakaten, fordi kontrollsiden og fingeravtrykket leser attributtet.
- **Gamle variabler fjernes.** `renderPlakat()` satte variablene på `#plakat` uten å fjerne dem fra forrige mal, mens måleelementet alltid startet tomt. En ny variabel i én mal merket derfor også de neste plakatene i kontrollen som endret. Nå fjernes de som ikke er med i den nye beregningen (`forrigeVars`). Kontrollen merket 66 plakater, og ingen av dem så annerledes ut (sammenlignet med html og beregnet stil uten variablene på roten).
- **Kontroll.** 273 bilder (280 uten de sju i «Stort bilde»), ingen plassadvarsler. De sju kalenderbildene ble merket fordi variablene til kortet er borte, og ser like ut som før. Nøklene i kontrollen heter nå «Innlegg» og «Historie» uten «Bilde øverst».

## Plakat med stempel og fakta med ikon (8. desember 2026)

Skisse C i `original/skisser-des2026/plakatene.html`. Plakat var et dokument mer enn et innlegg: informasjonen sto som etikett og verdi i to kolonner (seks ruter i et kurs), avsenderen var en liten overlinje, og «Booking åpner» hadde tre tidsangivelser (datofelt, merkelapp og periode). Nå har Plakat de samme byggeklossene som Merkelapp.

- **Stempelet** står på fotoet i stedet for overlinjen (`malStempel()`), 210 px ned i historie. Skyggen øverst (`.a-scrim--topp`) var der for at den hvite overlinjen skulle kunne leses, og er slettet. Avkryssingen for stempelet (`#vis-merke-felt`) vises nå også i Plakat.
- **Fakta med ikon** (`malPlakatFakta()`, `.a-fakta`): hvit sirkel med ikon og verdien ved siden av i 30 px, i to kolonner. Opptil fire (`FAKTA_MAKS`). Etikettene er borte, så verdien må bære seg selv.
- **Hvilke fire.** `faktaAlle` i `js/innhold.js` har alle opplysningene i rekkefølgen fra `ARR_INFO` og `TIPS_INFO`, og bildet viser de fire første som er fylt ut. Tur: tid, sted, passer for og påmelding. Kurs: tid, sted, pris og frist. Dugnad: tid, sted, ta med og servering. Turtips: lengde og varighet, gradering, start og kollektivt. Sesong og Meny har to, som før. Resten står i forslaget til posttekst, som fortsatt lister alt med etikett (`info`). Skjemaet sier hvilke felt som faller utenfor (`#fakta-utenfor`). «Passer for» er flyttet ned i skjemaet, så rekkefølgen er lik i skjemaet, bildet og postteksten.
- **Fristen** sier selv hva den er: «Torsdag 24. september» blir «Påmelding innen torsdag 24. september» (`fristTekst()`). Står det «påmelding», «frist», «innen» eller «senest» i feltet, brukes teksten som den er.
- **Lange verdier.** En verdi som trenger mer enn to linjer i en kolonne, får hele bredden, og det samme får en som blir stående alene i raden (`plakatFakta()` i `js/beregn.js`). Linjene telles i måleelementet. Et anslag ut fra tekstbredden bommet på verdier rett under grensen, som ble tre linjer etter linjeskift ved ordgrensene. Linjene er balansert (`text-wrap: balance`), så ikke ett ord står alene.
- **Nye ikoner** fra Lucide: `pris` (seddel), `folk`, `sekk` og `buss`. Gradering har prikk i graderingsfargen i den hvite sirkelen (`.a-grad`).
- **Dato som undertittel.** Med merkelapp står merkelappen over tittelen, og datoen blir undertittel når undertittelen er tom (`underEllerDato()`), som i Merkelapp og Postkort. Datofeltet vises bare uten merkelapp (arrangement, og sesong med tom merkelapp). Regelen er dermed lik på alle tre nivåene, og hjelpeteksten i skjemaet er én setning. (Erstattet 14. desember 2026: datoen har egen linje i Merkelapp og Plakat, se «Dato uten boks».)
- **Fotoet ble større.** I kontrollens 24 Plakat-innlegg gikk fotoet fra 742 til 778 px i snitt, og det laveste fra 574 til 665 px. Alle de 67 turforslagene fra UT.no får plass i begge formater uten advarsel, med minst 611 px foto i innlegg (grensen er 540).
- **Eksport.** html2canvas tegner rutenettet, ikonene og de balanserte linjene likt som nettleseren. Sjekket med Kurs i innlegg og «Booking åpner» i historie med Turbo og bånd.
- **Kontroll.** 273 bilder, ingen plassadvarsler. De 48 Plakat-bildene er endret. Kontrollen merket 258, fordi variabelen `--a-etikett-size` er borte fra alle enkeltmalene. De 210 andre ser like ut som før (sammenlignet med html og beregnet stil uten variablene på roten).
- **Ikke gjort:** skjemaet er bare sett på PC-bredde.

## Skjemaet (8. desember 2026)

Skissene A til E i `original/skisser-des2026/skjema.html` (runde 2). Tre ting bremset: formatet sto sist, selv om det er det første man vet. Utsnittet ble justert med glidere i skjemaet, mens bildet på mobil lå bak «Se bildet». Og navnene på nivåene betydde to ting. Daniel godkjente alle forslagene. Plakatene er ikke rørt.

- **Format som faner over bildet** (skisse A, `.formatvalg`). Innlegg, Historie og Karusell står over bildet, hver med en liten figur av formen. Det er valget som endrer bildet mest, og det står nå der endringen skjer. Karusell vises bare for turkalender og program. Spørsmålet «Format» med hjelpetekst i steg 5 er borte.
- **Verktøy under bildet** (`#verktoy`): «Juster utsnitt» og «Ny variant», som het «Prøv en annen variant» og sto over bildet. Setningen om hva varianten bytter (`#variant-hjelp`) leses fortsatt opp for skjermleser, men vises ikke. Overskriften «Forhåndsvisning» på brede skjermer er tatt ut. Fanene sier nok.
- **Tekstnivå med miniatyrer** (skisse B). De tre knappene viser hver sin lille tegning av oppsettet over det valgte fotoet, med merkelappen i valgt farge, og heter «Bare bilde», «Bilde med tittel» og «Bilde og tekst». Før het de Postkort, Merkelapp og Plakat, og Postkort var også en mal og Merkelapp et felt. Nøklene (`postkort`, `merkelapp`, `plakat`) og navnene i koden er uendret, så lagrede skjema leses som før.
- **Steg 4 og 5** (skisse C). Bilde har bare bildevalget: last opp, «Nytt eksempelbilde» og «Juster utsnitt». Utseende har farge, signatur og detaljer. Fargeknappene har en prikk med fargen (`fargeprikker()`), så man ser at Vinter er blå uten å prøve. Karusellens felt står i Innhold under listen, sammen med resten av innholdet.
- **Utsnitt ved å dra i bildet** (skisse D). «Juster utsnitt» slår på en modus der bildet kan dras med finger eller mus. Bildet får sort ramme og et hint som forsvinner ved første drag. Verktøyraden byttes med zoomglider, «Midtstill» og «Ferdig» i samme høyde, så bildet ikke endrer størrelse. Escape lukker. På mobil åpner knappen i steg 4 bildet og modusen i ett trykk, så man ikke lenger beskjærer i blinde. De tre gliderne i skjemaet er borte.
- **Slik regnes dragingen** (`kobleDra()` i `js/hendelser.js`). x og y er prosent av det som stikker utenfor flaten, som `background-position`. Ved start leses beregnet `background-size` og `background-position` på fotoet, og flyttingen på skjermen deles på forhåndsvisningens skala og på overskuddet. Verdiene lagres med to desimaler, for hele prosent gir hopp når overskuddet er stort. En akse uten overskudd røres ikke og følger fortsatt fokuspunktet.
- **Tastatur og skjermleser.** Gliderne for vannrett og loddrett finnes fortsatt, skjult (`.utsnitt__flytt`), rett før zoomglideren i tabulatorrekkefølgen. Har en av dem fokus, får bildet fokusring (`:has()`). De ligger fast øverst i raden, ellers rullet siden litt når de fikk fokus. `settVerdi()` setter alltid glidere, også når de har fokus. Ellers flyttet ikke «Midtstill» zoomglideren, fordi den har fokus når modusen åpnes.
- **Sider uten foto.** På karusellens listesider er «Juster utsnitt» av, og modusen lukkes hvis man blar dit. Den lukkes også når bildet lukkes på mobil.
- **Varslene over lagreknappen.** Oppløsningsvarselet sto i utsnittsboksen i skjemaet. Nå står det sammen med «får ikke plass» i ett felt over lagreknappen (`.lagre__varsler`). Feltet ligger i `#lagre` og telles med når bildet skaleres, så knappen fortsatt står i vinduet.
- **Ordlyd** (skisse E). «Hvem legger ut?» (før «Hvem poster?»), «teksten til innlegget» (før «posteteksten») og «Tekst til innlegget» (før «Forslag til posttekst»). Profilen ber om norske ord der de finnes. Koden heter fortsatt `posttekst`.
- **Farger.** Siden har profilens beige (`--beige-lys`) som bakgrunn. Knappene er beige med tynn kant, og sorte når de er valgt. `--beige` er ute av verktøyet.
- **Kontroll.** 2723 bilder med alle hyttene: ingen endret og ingen plassadvarsler. Endringen gjelder bare skjemaet og forhåndsvisningen.
- **Sjekket** på 1280 × 800 og 375 × 812 i nettleserpanelet: faner, modus, draging, zoom, «Midtstill», Escape, tastatur og karusell. **Ikke sjekket:** en ekte telefon, Safari og artifacten på claude.ai. Skissesiden laster verktøyet selv, så rammene «I dag» der viser ikke lenger det gamle skjemaet.

## Mobilflyt og deling (16. oktober 2026)

Fase 2 av gjennomgangen. Målt før endringen: på en iPhone (375 px) sto bildet på y 3030 av 3870, under «Last ned bildet» på y 2642, og på iPad liggende (1024 px) på y 3375. Vertskapet lastet ned uten å ha sett bildet, og på iPhone havnet enkeltbilder i Filer, ikke i Bilder. Daniel godkjente en skisse før koden ble endret (`original/skisser-fase2/mobilflyt.html`, ignorert av git).

- **To oppsett, skille på 900 px.** Fra 900 px står skjemaet til venstre og forhåndsvisningen fast til høyre. Før krevde to kolonner 1044 px, så iPad liggende fikk dem ikke. Under 900 px (telefon og iPad stående) har siden en fast linje nederst med en levende miniatyr av bildet, «Se bildet» og «Lagre eller del».
- **Forhåndsvisningen over hele skjermen.** Begge knappene i linjen åpner forhåndsvisningen over hele skjermen, så bildet alltid er sett før det lagres. «Tilbake til skjemaet» eller Escape lukker, og man står der man var i skjemaet. Den lukkede forhåndsvisningen er usynlig (`visibility: hidden`), ikke `display: none`, fordi `sjekkPlass()` og miniatyren må kunne måle plakaten mens skjemaet fylles ut.
- **Lagreknappen står under bildet** på alle skjermer. `skalerForhandsvisning()` krymper bildet så alt fra toppen til og med knappen (fra 8. desember 2026 formatfaner, verktøyrad, karusellknapper og varsler) står innenfor vinduet. Høydene måles, fordi teksten kan gå over flere linjer. På brede skjermer ruller kolonnen selv, så bildet og knappen er synlige også nederst i skjemaet, og teksten til innlegget nås ved å rulle i kolonnen. Før endte «Forrige» og «Neste» i karusellen 32 px under skjermkanten på 1280 × 800.
- **Lagre eller del.** På mobil med delingsark lager første trykk bildet, og knappen sier fra at det er klart. Andre trykk åpner telefonens delingsark, der «Lagre bilde» legger det i Bilder. Telefonen krever et nytt trykk før delingsarket kan åpnes, samme løsning som karusellen hadde fra før. På datamaskin heter knappen «Last ned bildet» og laster ned i ett trykk.
- **Advarsler i linjen nederst.** Mens forhåndsvisningen er lukket på mobil, viser linjen en kort versjon av advarselen («8 turer får ikke plass», «Teksten får ikke plass») i stedet for format og størrelse.
- **Ny rekkefølge:** Hvem poster, Hva vil du fortelle, Innhold (med turlisten og programmet), Bilde og Utseende (format, oppsett, farge eller signatur, tekststørrelse og detaljer). Før kom format, tekststørrelse og nivå før innholdet, og turlisten sto helt nederst. «Hvor mye tekst skal stå på bildet?» står under «Hva vil du fortelle?» og ikke i Utseende, fordi nivået bestemmer hvilke felt som vises i Innhold. Kom det etterpå, ville nye felt dukket opp over der man er. Fra 8. desember 2026 heter første steg «Hvem legger ut?», formatet velges over bildet, og Utseende har bare farge, signatur og detaljer (se «Skjemaet»).
- **Felt som ikke kommer med i bildet, skjules.** Felt som bare brukes i Plakat (kort tekst, meny, pris, påmelding, start og resten av informasjonen) har `data-nivaa="plakat"`. Felt som Postkort-signaturen ikke bruker, men Merkelapp gjør (andre fakta, sted, gradering og pris), har `data-nivaa="merkelapp plakat"`. Typen arrangement (tur, kurs, dugnad) styrer bare Plakat-felt og vises derfor bare der.
- **Synlige etiketter.** Hvert felt har navnet sitt over seg (`.skjemafelt` med `.etikett`), og plassholderen viser bare et eksempel. Før var plassholderen eneste etikett, og siden feltene er fylt med eksempeltekst, syntes navnet aldri.
- **Turlisten** viser hver tur som én linje med datofelt, turmål, klokkeslett og sted. Bare turen som redigeres er åpen (`apenTur`, lagres ikke). En ny tur åpnes med fokus i turmålet. «Flytt opp», «Flytt ned», «Fjern» og «Ferdig» ligger i den åpne turen.
- **«Får du ikke lastet ned?»** erstatter «Reserveløsning: prompt til Claude», som var sjargong for de fleste vertskap. Prompten er fjernet helt (Daniel, 16. oktober 2026), fordi verktøyet skal bruke ekte foto og vertskapet neppe har Claude. Hjelpen gir råd om Messenger og Facebook, iPhone og datamaskin. Åpnes siden inne i Messenger, Facebook eller Instagram, vises i tillegg et varsel øverst om å åpne siden i nettleseren, fordi nedlasting sjelden virker der.
- **Ord som betydde to ting.** Signatur C heter «Med kant» (før «Postkort», som også er malen og nivået), og avkryssingen heter «Vis stempel med logo og navn» (før «Vis merkelapp med logo og navn øverst»).

## Bildekvalitet (16. oktober 2026)

Fotografens del av gjennomgangen. Midtutsnittet kuttet ofte motivet: på Fannaråkhytta-3 står personen ved 78 til 98 % av bredden, men Innlegg viste bare 27 til 73 %, og på Leirvassbu-1 ble skiløperne kuttet i Historie. Standardzoom på 115 % kuttet og forstørret i tillegg.

- **Fokuspunkt.** Hvert eksempelbilde har `fokus: [x, y]`, motivets plass i prosent fra venstre og ovenfra. Punktene ble satt ved å se på alle 172 bildene med rutenett, og kontrollert med utsnittene for Innlegg, Historie, Plakat og kalenderens fotobånd tegnet inn. Der to motiver ikke får plass i Historie (f.eks. to grupper i hver sin kant), er det tydeligste valgt.
- **Fokuspunktet legges midt i flaten.** Standardutsnittet har `x` og `y` lik `null`, og da regner `bakgrunn()` ut posisjonen som legger fokuspunktet i midten, så langt bildet rekker (`fraFokus()`). Et motiv helt ute i kanten havner ved kanten av flaten i stedet for å forsvinne. Å sette gliderne lik fokuspunktet ville ikke virket: gliderne er prosent av det som stikker utenfor flaten, som `background-position`, så punktet havner på samme prosent av flaten og ikke i midten. Regnestykket må kjenne både flaten og bildet, og gjøres derfor ved hver render. Da passer samme fokuspunkt i alle formater og oppsett.
- **Gliderne** viser utsnittet som faktisk brukes. Flytter brukeren en glider, blir den aksen fast, mens den andre fortsatt følger fokuspunktet. Egne bilder har ikke fokuspunkt og midtstilles. Fra 8. desember 2026 flyttes bildet ved å dra i det, og gliderne for vannrett og loddrett er bare for tastatur og skjermleser (se «Skjemaet»). Dras bildet, blir begge aksene som har noe å flytte på, faste.
- **Zoom 100 %.** Standard og «Midtstill» er 100 %, så hele komposisjonen er med og bildet ikke forstørres mer enn flaten krever. «Midtstill» går tilbake til fokuspunktet. Lagret utsnitt med de gamle standardverdiene (50, 50, 115) blir det nye.
- **Oppløsningsvarsel.** `bakgrunn()` regner ut forstørrelsen, dekning × zoom, der 1 er ett bildepunkt per punkt i det ferdige bildet. Over 1,5 (`MAKS_FORSTORRELSE`) vises det over lagreknappen (i utsnittsboksen til 8. desember 2026) hvor mye bildet forstørres og hvor stort det bør være på lengste side. Ved zoom over 100 % foreslås mindre zoom først. Med de større originalene (under) vises varselet bare for hyttebildene som ikke finnes større på UT.no.
- **Bilderolle.** Tilfeldig valg ga feil stemning, f.eks. Leirvassbu-2 (mørk blåtime) til «Booking åpner». Hyttebildene har derfor `rolle`: oversikt (hytta eller landskapet), folk, inne eller detalj. `MAL_ROLLE` sier hva malen helst vil ha: Sesong og booking oversikt, Mat og meny inne og Arrangement folk. Sesongen går foran rollen, så påske gir fortsatt vinterbilde, men bilder innefra passer alle årstider, så Mat og meny får stua også i påsken. Byttes malen, byttes bildet hvis rollen ikke passer. «Nytt bilde fra hytta» blar i fast rekkefølge, først bildene med malens rolle og så resten fra sesongen, så alle bildene kan nås med knappen.
- **Fotografnavn.** Navnene i `js/hytter.js` var skrevet som på UT.no, men UT.no skriver noen personer ulikt fra bilde til bilde. De er samlet til én skrivemåte etter avklaring med Daniel: Marius Dalseg (ikke «Marius Dalseg Sætre» eller «/DNT»), Jasemin Folvik, Geir Lyftingsmo, Liva Ducena Fjeld, Leela Misj Guenin og Sindre Thoresen Lønnes. «DNT Oslo og Omegn», «Bjørnhollia» og «Martin Amble Ruge / Bortelaget» står som på UT.no.
- **Originaler på UT.no.** Alle 143 hytte- og turbildene er koblet til sitt bilde på UT.no (sideforhold, fotograf og sammenligning av miniatyrer). 100 bilder er byttet til større originaler samme dag, hentet fra `res.cloudinary.com/ntb` med lengste side maks 2400 px, aldri forstørret (`w_2400,h_2400,c_limit,q_80,f_jpg`). Filnavnene og fokuspunktene er de samme, og hvert nytt bilde er kontrollert mot det gamle (mål, sideforhold og miniatyr). 69 er nå 2400 px, og 31 har originalens fulle størrelse (2000 til 2309 px). Fem stående turbilder var allerede 2400 px høye og er beholdt. 38 bilder er like store som originalen (1200 til 1536 px) og kan bare bli bedre ved å bytte til et annet foto, blant dem Fannaråkhytta-3, Aurlandsdalen-1 og Søta Sæter-1. `sandhaug-4.jpg` er en forstørret kopi av en original på 1200 × 674. Antall bilder over 1,5 i Historie går fra 121 til 43 av 143, og i en gjennomgang av alle hytter, maler og formater falt varslene fra 134 til 56 av 325 visninger. Bildene er nå 67 MB til sammen (før 42 MB), men hvert bilde lastes bare når det vises. Bildeserveren gir originalens mål uten å laste ned bildet: `https://res.cloudinary.com/ntb/image/upload/fl_getinfo/v1/<id>`. Hytter med mer enn 20 bilder viser bare de 20 første i UT-verktøyet, resten står i hyttesiden på ut.no.

## Turforslag fra UT.no (15. oktober 2026)

Turtips for en hytte starter med et ekte turforslag fra hytta, i stedet for turlagenes «Sognsvann rundt». Det treffer bedre, og vertskapet får en lenke til UT.no å legge i teksten til innlegget.

- **Kilde.** Turforslag på UT.no innen cirka 3 km fra hytta, med DNT-forening eller turlag som eier. Ikke turer fra privatpersoner eller andre organisasjoner. Helst én sommer-dagstur og én ski-dagstur. Har hytta ingen i nærheten, brukes et turforslag som går til eller gjennom hytta, eller en merket DNT-rute fra hytta.
- **Tekst.** Tittel, undertittel og tekst er skrevet ut fra UT-beskrivelsen, uten å legge til noe som ikke står der. Lengde, varighet, gradering, start, kollektivt og beste tid kommer fra UT. Graderingen mappes til `GRAD`: Enkel og Tilrettelagt blir Enkel, Middels krevende blir Middels, Krevende blir Krevende og Ekstra krevende blir Ekspert.
- **Foto.** Turens eget foto fra UT.no, med fotograf, i `assets/img/hytter/turer/`. Knappen «Nytt eksempelbilde» skjules så lenge turens foto brukes. Bytter man til en annen mal, kommer hyttas egne bilder tilbake.
- **Valg av tur.** Ingen liste. Turtips velger turen som passer dagens måned (`maneder`), og «Nytt turforslag» bytter til hyttas neste. Som ellers byttes bare felt som fortsatt har forrige eksempeltekst, så det vertskapet har skrevet selv blir stående.
- **Posttekst.** Linjen «Les mer på ut.no/turforslag/<id>» kommer med så lenge tittel eller tekst fortsatt er turens egen. Skriver vertskapet om begge, kan det være en annen tur, og lenken faller bort.
- **Turlag** er uendret. Bytter man fra hytte til turlag, kommer Sognsvann-eksempelet tilbake.
- **Omfang.** 67 turer for de 25 hyttene, 61 med eget foto. Seks turer mangler brukbart foto i UT (eller fotografen er ukjent) og bruker hyttas bilde fra samme sesong. Ruter har ikke sesong i UT, så månedene er utledet fra kvisteperioden eller hyttas åpningstid. Fire tekster og én kollektivlinje er kortet litt ned, så ingen tur gir plassadvarsel i Plakat.

## Plakat til utskrift (11. desember 2026)

Turlag og hytter laget plakater i Papirfly eller hentet ferdig trykte. Turposten har fått en egen del for plakater til utskrift, valgt øverst i skjemaet («Sosiale medier» eller «Plakat til utskrift», `state.modus`). Modusen heter `utskrift` i koden, fordi «plakat» allerede er tekstnivået, `#plakat` og `renderPlakat()`. Klassene har prefikset `u-`, og koden ligger i `js/utskrift.js`.

- **Fire maler.** Arrangement, Åpen hytte, Bli medlem og Oppslag, valgt ut fra plakatene som faktisk brukes (Kom deg ut-dagen, Åpen hytte, medlemsplakaten og hytteoppslagene i SharePoint). Flyeren er ute: den er tosidig og i et annet format. Alle fire vises for både turlag og hytter. Ingen partnerlogoer, samarbeidspartnere nevnes i teksten.
- **Veien hit.** De første sju skisserundene bygget på Turpostens eget formspråk fra innleggene (stempel, merkelapp, fargefelt). To oppsett ble bygget, «Foto og fargefelt» og «Foto over hele arket» med merkelapp, men Daniel var ikke fornøyd: for mange bokser, for lite helhet. Runde 7 (håndskrift og minimalisme) ble avvist. Runde 8 tok utgangspunkt i DNTs egne grep i Brand Book 2.0 (logoen midtstilt øverst, lys beige, klistremerke med stiplet kant, stedsmerke, kartnål og «Turen starter med T») og i plakater fra nasjonalparker og museer. Daniel valgte retning H og I, og de erstattet de to som var bygget. Retning J ble ikke valgt. Skissene ligger i `original/skisser-plakater/runde8.html`.
- **Faste tekstplasser.** Brukerne skal bytte tekst og bilde, ikke designe. Arrangement har tittel, dato, tid, sted, én kort setning og klistremerke. Åpen hytte har det samme uten sted. Bli medlem har tittel, én linje om fordelene og klistremerke. Oppslaget har tittel, opptil seks punkter og en takk. Feltene har maksgrense på tegn (tittel 32 til 44, klistremerke 24), for en plakat leses på avstand. Daniels tilbakemeldinger gjennom rundene: mer luft, færre bokser, helhet foran tekstmengde.
- **To oppsett.** «Beige ark» (`ark`, standard, retning H) har teksten midtstilt på lys beige og bildet under med 40 px avrundede hjørner. Det tåler alle bilder, fordi ingen tekst står på fotoet. «Foto over hele arket» (`foto`, retning I) har logoen øverst og teksten nederst rett på fotoet. Alle fire malene har begge. Lagret `felt` fra første utgave blir `ark`.
- **Lys beige.** Arket er `#FFF7E9` (`--ark-beige`), lys beige i Brand Book 2.0, som i skissene. Turpostens `--ny-beige` (`#F8F2E4`) er litt gråere og er ikke endret. Hvilken av dem som er riktig for resten av verktøyet, er ikke avklart.
- **Tittelen er ABC Social Extended Medium**, ikke Whitman. Skissene viste begge, og Daniel valgte det profilen sier. Innleggene til sosiale medier beholder Whitman. Tittelen måles med lerret (`UT_TITTELFONT`) og har egne trinn (`TITTEL` i `js/utskrift.js`): først én linje fra største til minste størrelse, så to linjer. I `ark` 156 til 120 px på én linje og 122 til 84 på to, i `foto` 160 til 120 og 128 til 88. Oppslaget har lavere trinn, fordi punktene trenger plassen. Sporingen er -0,025 em (`UT_TITTELSPORING`, lik `.u-tittel`). Passer tittelen ikke på to linjer i minste størrelse, sier skjemaet fra.
- **Logoen** står midtstilt øverst, rund og uendret i 104 px, med avsenderens navn og linjen under (f.eks. «1224 moh på Hardangervidda»). Uten navn står den alene. Stempelet fra innleggene brukes ikke, og heller ikke bånd og Turbo. Første utgave la logoen alene i stempelets hvite boks, og da så den ut som en T i en firkant. Logoen skal aldri se endret ut.
- **Ikke datofeltet.** Datofeltet med rød dagstopp og stort tall («kalenderikonet») brukes ikke i plakatene til utskrift (Daniel, 11. desember 2026). Datoen står som tekst under den røde streken, i DNT Rød på beige og hvit på foto.
- **Klistremerket** bærer det ene som skal ropes ut («Gratis for alle!», «Kafeen er åpen!», «Skann og bli med!»). Det er valgfritt, og uten tekst er det borte. Feltet er tomt som standard (Daniel, 14. desember 2026), med eksempelet bare som hjelpetekst i feltet, så klistremerket kommer først når noen skriver noe. Første utgave hadde eksempeltekst i feltet, og da fikk hver ny plakat et klistremerke brukeren måtte slette. Takken i oppslaget står fortsatt som standard. Sirkelen er 280 px med stiplet kant 15 px inn og tre gnister, og står rotert på bildekanten i `ark` og oppe til høyre i `foto`. `tilpassMerke()` prøver 40, 36, 32, 28 og 26 px og velger den største teksten og færrest linjer som står innenfor kanten, målt linje for linje mot sirkelens bredde i den høyden. Får teksten ikke plass i 26 px, sier skjemaet fra. I oppslaget er klistremerket avlangt og bærer takken. Fargen er lys rød, eller den lyse sesongfargen når en sesong er valgt (`UT_MERKEFARGER`), og «Ny variant» bytter bare den, og knappen er av når plakaten ikke har klistremerke.
- **Gnistene er streker, ikke SVG.** Som SVG inne i det roterte klistremerket falt de ut i PDF-en (html2canvas 1.4.1). Tre elementer med bakgrunnsfarge og rotasjon kommer med.
- **Stedsmerket** (`.u-tag`) er en pille med spiss ned. I arrangementet i `ark` står stedet der, på øvre bildekant, med det før første komma i fet («**Liastua,** Lillomarka»). I `foto` står stedet som egen linje i teksten. I oppslaget i `foto` er merket rødt med avsenderens navn og område, på kanten av den beige boksen.
- **Kartnålen** finnes bare i `foto` for hytter, i Arrangement og Åpen hytte: hyttenavnet i en hvit pille over en rød dråpe med logoen, som peker på hytta i bildet. Den står på et punkt i bildet, i prosent av bildet og ikke av arket, så den følger med når utsnittet flyttes eller zoomes. Standard er bildets fokuspunkt. Brukeren drar den i forhåndsvisningen eller bruker to glidere (for tastatur). Plasseringen gjelder bare bildet den ble satt for, og lagres ikke. Den holdes innenfor 16 til 84 % av bredden og 33 til 80 % av høyden, så den ikke havner på logoen, og skjemaet sier fra hvis den står oppå teksten. Når eksempelbildet ikke viser hytta utenfra (`rolle` er ikke `oversikt`), skjules den, og hyttenavnet står under logoen. Den kan også slås av. Åpen hytte velger helst oversiktsbildet, så kartnålen har noe å peke på. Kartnålen er DNTs eget element i Brand Book 2.0, men at logoen står i en rød dråpe, er ikke avklart med Daniel.
- **Bli medlem** har QR-koden i bildet: nede til venstre i `ark` med klistremerket over, og under teksten i `foto`. Fast adresse (`MEDLEM_LENKE`, `https://www.dnt.no/medlem`). `js/qr.js` er skrevet for Turposten, uten bibliotek, så den følger med til artifacten: byte-modus, feilretting M, versjon 1 til 6. Koden er 236 px på hvit flate og er lest med macOS sin QR-leser i ferdig PDF i både A4 og A3 etter ombyggingen. Endres adressen, må koden leses på nytt.
- **Oppslaget** har opptil seks nummererte punkter i to kolonner, med røde tall. Et siste punkt uten makker står midt under. I `ark` står punktene under tittelen og bildet nederst. I `foto` står de i en beige boks nederst på fotoet (`.u-kort`), med «Turen starter med T» under (DNTs egen fil, bare skalert ned). Hyttene får helst et bilde innefra (`MAL_ROLLE`), siden oppslaget henger inne. Første utgave uten foto ble forkastet som den svakeste.
- **Bildets høyde i `ark`** er det teksten ikke trenger. Teksten øverst måles i måleelementet (`maalHoyde()`), og bildet får resten, minst 520 px, 640 px i Bli medlem (QR-koden og klistremerket står over hverandre) og 380 px i oppslaget. Oppslaget prøver et tettere trinn før skjemaet sier at punktene ikke får plass. I `foto` vokser teksten oppover og må ikke treffe logoen eller klistremerket.
- **Skyggen i `foto`** (`.u-skygge`) følger samme cosinuskurve som de andre, ni stopp per overgang: 0,62 øverst til 0 ved 34 %, og 0 ved 40 % til 0,84 nederst. Den øverste er mørkere enn i første utkast (0,62), fordi avsenderens navn sto svakt i hvitt mot lys himmel.
- **Format.** Plakaten er 1080 × 1527 px for både A4 og A3 (A-forhold), så 1 px er 0,194 mm på A4 og 24 px omtrent 13 punkt. A4 og A3 er fanene over bildet, og de deler utsnitt (`utsnittNokkel()`). Bare siden i PDF-en er forskjellig.
- **Bildevalg.** `ark` bruker alltid det liggende eksempelbildet og `foto` det stående. Valgte verktøyet etter flatens form, ville bildet byttet når tittelen gikk over to linjer. Et liggende eget bilde i `foto` viser bare en smal stripe av motivet, og skjemaet foreslår «Beige ark».
- **Fotografen står på plakaten**, fordi det ikke finnes noen tekst til innlegget. «Foto: Navn» i 15 px, omtrent 8 punkt på A4. Det er den eneste teksten under 24 px, og gjelder bare utskrift. Eksempelbildene har navnet fra før, og med eget bilde kommer det et felt for fotografen.
- **Ord med bindestrek holdes samlet** i løpende tekst (`tekst()` og `.u-hel`), så en linje ikke slutter med «DNT-».
- **PDF.** Plakaten tegnes med html2canvas i skala 2,3 (`UT_SKALA`, 2484 × 3512 px, 300 punkter per tomme i A4 og 212 i A3) på hvit bakgrunn, lagres som JPEG og legges over hele siden i en PDF med én side (`lagPdf()` i `js/pdf.js`, uten bibliotek). Plakatene er for egen skriver, uten utfall og skjæremerker, og de fleste skrivere lager en smal hvit kant. Etter ombyggingen er sju PDF-er laget gjennom verktøyets egen eksport og sett som bilde: stiplet kant, rotert klistremerke, stedsmerke med spiss, avrundet bilde, kartnål og skygge kom riktig med. Ingen er skrevet ut på papir.
- **Bildekvalitet.** Varselet over lagreknappen regner i punkter per tomme på papiret: 1080 / arkets bredde i tommer / forstørrelsen. Under 90 varsles det, og anbefalt størrelse regnes mot 150. Grensen er lavere enn for trykksaker som holdes i hånden, fordi en plakat ses på avstand. A3 gir 71 % av A4, så varselet kommer oftere der.
- **Kontrollsiden** tegner de fire malene for turlag og én hytte i beige ark og foto over hele arket, uten klistremerke og med et den skriver inn selv, med ny variant én gang per mal, og for hytta også uten kartnål der den finnes (38 plakater). Etter ombyggingen var ingen av de 273 bildene til sosiale medier i standardkjøringen endret, sammenlignet med siste commit med ny rødfarge.

Ikke avklart: om lagring av PDF virker i artifacten på claude.ai (ikke prøvd), om medlemsfordelene i eksempelteksten er de foreningen vil fremheve, lys beige (se over), og logoen i kartnålens dråpe.

## Dato uten boks (14. desember 2026)

Det hvite datofeltet med rødt dagbånd («kalenderikonet») er ute av alle bildene. Daniel ba om noe som kunne erstatte det, fikk fire skisser (rød datolinje, dato i merkelappen, klistremerke og rødt tall uten boks), og valgte etter en designkritikk og en runde til å bygge datolinjen i enkeltmalene og det røde tallet i listene. Skissene ligger i `original/skisser-datofelt/` (ignorert av git): `index.html` er runde 1, `runde2.html` runde 2 med før og etter, og `bygget.html` viser de samme tilfellene slik verktøyet tegner dem nå.

- **Hvorfor:** Datofeltet var en boks til i et bilde som alt hadde stempel og merkelapp. Det tok 220 px av tittelens bredde i Plakat, sto som en hvit boks på fotoet i Merkelapp, og datoen falt ut av bildet når både merkelapp og undertittel var fylt ut. Plakatene til utskrift hadde alt gått over til rød strek og dato i rødt (11. desember 2026), så innleggene og plakatene så ut som to ulike verktøy.
- **Plakat** («Bilde og tekst»): tittel, kort rød strek (`.a-strek`, 132 × 4 px) og datoen i DNT Rød (`.a-dato`, 42 px ABC Social Extended Bold), som i plakatene til utskrift. Avstandene er tittel 28 px, strek 22 px, dato 10 px, undertittel. Tittelen har alltid hele bredden: «Høsttur til Kikutstua» gikk fra 90 til 104 px. Datolinjen tar høyde, så fotoet gikk fra 757 til 688 px med eksempelinnholdet (990 px i historie). Minstehøyden på 540 og 840 px er uendret. En tittel som alt var på minste størrelse over to linjer, blir ikke større.
- **Merkelapp** («Bilde med tittel»): datoen i hvitt rett under tittelen (`.m-dato`, 46 px), uten strek, fordi en rød strek ikke bærer på foto. Avstandene er tittel 24 px, dato 12 px, undertittel. Den følger plasseringen (nede, oppe og midtstilt).
- **Datoen har alltid egen linje** i Merkelapp og Plakat, også med merkelapp og undertittel. `underEllerDato()` gjelder bare Postkort-nivået, der signaturen fortsatt viser datoen som undertittel når merkelappen står som overlinje.
- **Turkalender og program:** dagen står uten boks (`.p-dagtall`), med dagsnavnet i sort (26 px, sporing 0,08 em) over datoen i DNT Rød (60 til 64 px, `TEKST.dato`, linjehøyde 0,8). Kolonnen er 92 til 104 px (`TEKST.dagBredde`), 20 px smalere enn datofeltet var. En dag med ett punkt på én linje er ikke lenger minst like høy som boksen, så listen blir lavere: med seks turer på hver sin dag gikk fotoet fra 390 til 490 px i innlegg. I historie får de samme seks turene plass på et romsligere tekstrinn enn før. Åtte turer på fire dager er uendret, fordi høyden der alt var bestemt av punktene.
- **Karusellen** har samme dagstall (`.k-dagtall`, 124 px kolonne, dagsnavn 26 px og tall 76 px). De vekslende blokkene står som før, men den mørke beige boksen bak datoen på hvite blokker er borte. `--beige-mork` brukes nå bare i ikonsirklene i «Godt å vite».
- **Kontrast:** DNT Rød på lys beige er 4,36:1. Det holder for stor fet tekst (kravet er 3:1), ikke for liten, så rødt brukes bare på datoen i 42 px og oppover. Dagsnavnet i 26 px er sort.
- **Ryddet:** `malChip()`, `malDatofelt()`, `.a-chip`, `.p-chip`, `.k-chip` og variablene `--a-chip`, `--a-dag-size`, `--a-maaned-size`, `--chip` og `--k-chip` er slettet. `TEKST.chip` heter `dagBredde`.
- **Kontrollert:** kontrollsiden viste at bare bildene med dato er endret i utseende: arrangement og «Booking åpner» i Merkelapp og Plakat, turkalender, program og karusell (43 av 311). De andre innleggene er merket som endret fordi variablene til datofeltet er borte fra `#plakat`. Plakatene til utskrift er urørt. Ingen av de 2761 bildene med alle 25 hyttene har plassadvarsel. Eksporten er prøvd med html2canvas for Plakat, Merkelapp, turkalender og karusell.
