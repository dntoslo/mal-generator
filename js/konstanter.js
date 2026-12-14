/* Konstanter: maler, nivåer, signaturer, farger, tekststørrelser,
   formater og eksempelbilder. Importerer ingenting, så den er ferdig før alle andre. */
export var LAGRINGSNOKKEL = "dnt-ukens-turer-v1";
// Skjemaet tar åtte turer i innlegg og historie. Om de får plass i bildet, måles i
// beregnTurkalender(). Karusellen fordeler listen på flere bilder.
export var MAKS_TURER = 8;
export var MAKS_KARUSELL = 20;
export var HYTTER = window.HYTTER || [];
// Adressen til Turposten som artifact på claude.ai. Rammen kjenner ikke sin egen adresse,
// så hyttelenken bygges av denne (hytteLenke() i valg.js).
export var ARTIFACT_ADRESSE = "https://claude.ai/artifact/4fCcVirNSJ7inLLzJknnXV";
export var HYTTEMAPPE = "assets/img/hytter/";
export var TURMAPPE = "assets/img/hytter/turer/";

// Graderingsfargene følger DNTs graderingsstandard (grønn, blå, rød, sort),
// ikke merkevarepaletten. Rød er likevel DNT Rød fra paletten.
export var GRAD = {
  "Enkel":    "#2E6B3E",
  "Middels":  "#316095",
  "Krevende": "#D82D20",
  "Ekspert":  "#0F0F0F"
};

// Tekststørrelsene i turlistene. Valget «Stor tekst» ble fjernet 8. desember 2026, så det er
// bare ett sett. Hver liste har fire trinn: trinn 0 er romsligst, trinn 3 er tettest.
// Fra 16. oktober 2026 er det man leser for å bli med, minst 30 px:
// sted 30, turmål 34 og klokkeslett 36. 24 px i bildet blir bare ca. 8,7 px på en iPhone.
// Dagsnavnet foran dagen er 26 px. Datotallet er i ABC Social Extended Bold og rødt, uten boks
// (14. desember 2026). dagBredde er kolonnen med dagen.
// luft er polstringen over og under hver dag i listen, se beregnTurkalender(). De mindre
// størrelsene til kortet i «Stort bilde» gikk ut med oppsettet 8. desember 2026.
export var TEKST = {
  dagBredde: [104, 98, 92, 92],
  dag: [26, 26, 26, 26], dato: [64, 62, 60, 60],
  title: [38, 36, 34, 34],
  meta: [32, 30, 30, 30], detalj: 26, tid: [40, 38, 36, 36],
  luft: [30, 26, 22, 18]
};

export var FORMATER = {
  // Nøklene er interne og lagres i skjemaet. Navnene er dem Facebook og Instagram bruker på norsk.
  feed:     { navn: "Innlegg",  bredde: 1080, hoyde: 1350, tekst: "1080 × 1350 px" },
  story:    { navn: "Historie", bredde: 1080, hoyde: 1920, tekst: "1080 × 1920 px" },
  // Karusell (15. oktober 2026) gjelder bare turkalender og program: forside, listen fordelt
  // på så mange bilder som trengs, og eventuelt «Godt å vite» til slutt. Alle i innleggsformat.
  karusell: { navn: "Karusell", bredde: 1080, hoyde: 1350, tekst: "1080 × 1350 px per bilde" },
  // Liggende (1920 × 1080) ble fjernet 28. september 2026. Lagret «liggende» blir Innlegg i hent().
  // Plakater til utskrift (11. desember 2026). A4 og A3 har samme sideforhold, så plakaten tegnes
  // likt i begge (1080 × 1527 px), og bare siden i PDF-en er forskjellig. «pdf» er siden i punkter,
  // «tommer» er bredden, til utregningen av punkter per tomme i opplosningTekst().
  a4: { navn: "A4", bredde: 1080, hoyde: 1527, tekst: "A4, 210 × 297 mm", pdf: [595.28, 841.89], tommer: 8.27 },
  a3: { navn: "A3", bredde: 1080, hoyde: 1527, tekst: "A3, 297 × 420 mm", pdf: [841.89, 1190.55], tommer: 11.69 }
};

// Det Turposten lager: bilder til sosiale medier eller plakater til utskrift. Modusen bestemmer
// hvilke maler og formater som vises. I koden heter plakatene «utskrift» (prefiks ut og u-), fordi
// «plakat» allerede er et tekstnivå, #plakat og renderPlakat().
export var MODUS = {
  some:     { format: "feed" },
  utskrift: { format: "a4" }
};

// Malene. Turkalender er den opprinnelige, arrangement kom til 11. september 2026,
// turtips 25. september 2026 og hyttemalene 14. oktober 2026. «avsender» sier hvem
// som ser malen: tom betyr både turlag og hytter. Turkalender og program deler
// beregnTurkalender(), resten deler beregnEnkelt() og MALER_ARR. «modus» sier om malen er et
// bilde til sosiale medier eller en plakat til utskrift (11. desember 2026). Plakatene tegnes av
// beregnUtskrift() og malUtskrift() i utskrift.js.
export var MALVALG = {
  turkalender: { modus: "some", avsender: "turlag", hjelp: "Flere turer i én liste, for uka eller måneden." },
  program:     { modus: "some", avsender: "hytte",  hjelp: "Flere programpunkter i én liste, f.eks. påskeprogram eller ukeprogram." },
  sesong:      { modus: "some", avsender: "hytte",  hjelp: "Vi åpner, booking åpner, ledige senger, takk for sesongen eller vi søker folk." },
  meny:        { modus: "some", avsender: "hytte",  hjelp: "Dagens middag, gourmethelg eller pizzakveld." },
  arrangement: { modus: "some", avsender: "",       hjelp: "Ett arrangement: tur, kurs eller dugnad." },
  turtips:     { modus: "some", avsender: "",       hjelp: "Tips om ett turmål, med lengde, gradering og hvordan du kommer deg dit." },
  postkort:    { modus: "some", avsender: "",       hjelp: "Et fint bilde med signatur og nesten ingen tekst. Budskapet skriver du i teksten til innlegget." },
  utArrangement: { modus: "utskrift", avsender: "", hjelp: "Ett arrangement, f.eks. Kom deg ut-dagen: dato, tittel, tid og sted." },
  utApenHytte:   { modus: "utskrift", avsender: "", hjelp: "Åpen hytte, med dato og klokkeslett." },
  utMedlem:      { modus: "utskrift", avsender: "", hjelp: "Verveplakat med QR-kode til dnt.no/medlem." },
  utOppslag:     { modus: "utskrift", avsender: "", hjelp: "Oppslag med foto og opptil seks korte punkter, f.eks. det gjestene skal huske før de reiser." }
};

// De to oppsettene i plakatene til utskrift (skisse runde 8, 11. desember 2026, H og I). De
// bygger på DNTs egne grep i Brand Book 2.0 og erstattet «felt» (foto og fargefelt) og det
// første «foto» samme dag. «ark» er standard: teksten midtstilt på lys beige og bildet under med
// avrundede hjørner, så den tåler alle bilder. «foto» har foto over hele arket med teksten rett på.
export var UT_OPPSETT = {
  ark:  { navn: "Beige ark", tekst: "Teksten står midtstilt på lys beige, og bildet under med avrundede hjørner. Tåler alle bilder." },
  foto: { navn: "Foto over hele arket", tekst: "Fotoet fyller hele arket, med teksten rett på. Passer best med et stående bilde med en rolig flate nederst." }
};
export var UT_FELT = ["utArrDato", "utArrTittel", "utArrLinje", "utArrSted", "utArrSetning", "utArrMerke",
                "utHytteDato", "utHytteTittel", "utHytteLinje", "utHytteSetning", "utHytteMerke",
                "utMedlemTittel", "utMedlemLinje", "utMedlemMerke",
                "utOppTittel", "utOppPunkter", "utOppTakk", "utFotograf"];
// Punktene står i to kolonner, så seks fyller tre rader.
export var UT_MAKS_PUNKTER = 6;
// Klistremerket med stiplet kant har lyse farger fra paletten, som Brand Book 2.0 bare bruker på
// grafiske elementer. Nøklene er de samme som i FARGER, så fargevelgeren og «Ny variant» er felles.
export var UT_MERKEFARGER = {
  rod: "var(--ny-lys-rod)", vinter: "var(--ny-bla)", paske: "var(--ny-gul)",
  sommer: "var(--ny-lys-gronn)", host: "var(--ny-oransje)"
};
// Adressen i QR-koden på Bli medlem, og slik den står skrevet på plakaten.
export var MEDLEM_LENKE = "https://www.dnt.no/medlem";
export var MEDLEM_ADRESSE = "dnt.no/medlem";
// «Turen starter med T» står nederst i den beige boksen i oppslaget over foto.
export var PAYOFF = "assets/img/turen-starter-med-t.png";
// Plakaten tegnes 2,3 ganger så stor til PDF: 2484 × 3512 px, som er 300 punkter per tomme i A4
// og 212 i A3.
export var UT_SKALA = 2.3;
// Titlene i plakatene til utskrift er ABC Social Extended Medium, som i Brand Book 2.0 (Daniel,
// 11. desember 2026). Innleggene har Whitman. Fonten og sporingen må være like som på .u-tittel.
export var UT_TITTELFONT = '500 {px}px "ABC Social Extended"';
export var UT_TITTELSPORING = -0.025;

// Tittelfonten. Sporingen må være lik letter-spacing på .p-tittel, .a-tittel,
// .m-tittel, .s-navn og .k-tittel i app.css, ellers regner tilpassStorrelse() feil bredde.
export var TITTELFONT = '700 {px}px "Whitman"';
export var TITTELSPORING = -0.02;
// Snittene tilpassStorrelse() og maalBredde() måler med. Lastes før første måling i start().
export var MAALTE_FONTER = ['700 40px "Whitman"', '500 24px "ABC Social Extended"', '700 24px "ABC Social Extended"', '500 28px "ABC Social"'];

// Hvor mye tekst som står på bildet. Gjelder arrangement, turtips, sesong og meny.
// Postkort-malen bruker alltid postkortnivået. Merkelapp er standard.
// «Stort foto» ble til Merkelapp og «Foto og tekstfelt» til Plakat 14. oktober 2026.
// I skjemaet heter de «Bare bilde», «Bilde med tittel» og «Bilde og tekst» fra 8. desember 2026
// (index.html). Postkort er da bare malen, og merkelapp bare feltet og fargen.
export var NIVAA = {
  postkort:  { tekst: "Bare fotoet og en signatur. Budskapet skriver du i teksten til innlegget." },
  merkelapp: { tekst: "Fotoet fyller flaten, med merkelapp, kort tittel og opptil to fakta." },
  plakat:    { tekst: "Foto øverst, og tittel, opptil fire fakta med ikon og en kort tekst på lys flate under." }
};

// Tre postkortsignaturer. A er standard (14. oktober 2026). Bare stempelet (B) har logo.
// C het «Postkort» til 16. oktober 2026, men ordet betyr allerede malen og tekstnivået.
export var SIGNATURER = {
  a: { navn: "Stor", tekst: "Stor signatur rett på fotoet." },
  b: { navn: "Stempel", tekst: "Lite hvitt stempel med logo, navn og høyde." },
  c: { navn: "Med kant", tekst: "Fotoet med lys kant, som et postkort." }
};

// Fargen på merkelappen. Sesongfargene er fra den nye paletten og godkjent 14. oktober 2026.
// «lys» sier at fargen er lys nok til sort tekst, og «svak» er fargen på overlinjen når fargen
// brukes som fargefelt i plakatene til utskrift.
export var FARGER = {
  rod:    { navn: "Rød",    beskrivelse: "rød",          bg: "var(--dnt-rod)",        fg: "var(--hvit)", lys: false, svak: "var(--ny-lys-rod)" },
  vinter: { navn: "Vinter", beskrivelse: "vinterblå",    bg: "var(--ny-bla)",         fg: "var(--sort)", lys: true,  svak: "rgba(15,15,15,0.72)" },
  paske:  { navn: "Påske",  beskrivelse: "påskegul",     bg: "var(--ny-gul)",         fg: "var(--sort)", lys: true,  svak: "rgba(15,15,15,0.72)" },
  sommer: { navn: "Sommer", beskrivelse: "sommergrønn",  bg: "var(--ny-mork-gronn)",  fg: "var(--hvit)", lys: false, svak: "var(--ny-lys-gronn)" },
  host:   { navn: "Høst",   beskrivelse: "høstoransje",  bg: "var(--ny-oransje)",     fg: "var(--sort)", lys: true,  svak: "rgba(15,15,15,0.72)" }
};

// Plassering av teksten i Merkelapp. Byttes med «Ny variant».
export var PLASSERINGER = { nede: "teksten nederst", oppe: "teksten øverst", midt: "teksten midtstilt" };

export var ARR_TYPER = {
  arrangement: { hjelp: "Tur eller annet enkelt arrangement. Feltene «Passer for» og «Påmelding» er valgfrie." },
  kurs:        { hjelp: "Kurs med pris og påmeldingsfrist. Tomme felt vises ikke i bildet." },
  dugnad:      { hjelp: "Dugnad med hva folk skal ta med og hva som serveres. Tomme felt vises ikke." }
};

// Faktafeltene i arrangement: felt, etikett (til forslaget til posttekst) og ikon (til bildet).
// Rekkefølgen er den samme i skjemaet, i bildet og i postteksten. Plakat viser de fire første som
// er fylt ut (FAKTA_MAKS), så det viktigste for typen står først: pris og frist i kurs, ta med og
// servering i dugnad.
export var ARR_INFO = [
  ["arrTid", "Tid", "klokke"], ["arrSted", "Sted", "sted"], ["arrPris", "Pris", "pris"],
  ["arrFrist", "Påmeldingsfrist", "kalender"], ["arrTaMed", "Ta med", "sekk"], ["arrServering", "Servering", "bestikk"],
  ["arrPasserFor", "Passer for", "folk"], ["arrPamelding", "Påmelding", "info"]
];
// Så mange fakta med ikon viser bildet. Resten står bare i forslaget til posttekst.
export var FAKTA_MAKS = { merkelapp: 2, plakat: 4 };
export var ARR_FELT = ["arrTittel", "arrUnder", "arrDag", "arrDato", "arrMaaned", "arrTid", "arrSted", "arrTekst",
                "arrPasserFor", "arrPris", "arrFrist", "arrTaMed", "arrServering", "arrPamelding"];

// Faktafeltene i turtips, i denne rekkefølgen, med etikett og ikon som i ARR_INFO. Lengde og
// varighet står på samme linje i bildet, og gradering vises med prikk i graderingsfargen.
export var TIPS_INFO = [
  ["tipsLengde", "Lengde", "rute"], ["tipsVarighet", "Varighet", "rute"], ["tipsGrad", "Gradering", ""], ["tipsStart", "Start", "sted"],
  ["tipsKollektiv", "Kollektivt", "buss"], ["tipsPasserFor", "Passer for", "folk"], ["tipsUnderveis", "Underveis", "info"], ["tipsSesong", "Beste tid", "kalender"]
];
export var TIPS_FELT = ["tipsTittel", "tipsUnder", "tipsTekst", "tipsLengde", "tipsVarighet", "tipsGrad", "tipsStart",
                 "tipsKollektiv", "tipsPasserFor", "tipsUnderveis", "tipsSesong"];

// Sesong og booking. Typen bestemmer eksempelteksten og etikett og ikon på de to faktaene.
export var SESONG_TYPER = {
  apner:   { hjelp: "Når hytta åpner for sesongen.",
             fakta: [["Åpent", "kalender"], ["Bestilling", "seng"]] },
  booking: { hjelp: "Når bookingen åpner. Datoen står under tittelen i bildet.",
             fakta: [["Periode", "kalender"], ["Bestilling", "post"]] },
  ledig:   { hjelp: "Ledige senger i en periode.",
             fakta: [["Periode", "kalender"], ["Bestilling", "seng"]] },
  takk:    { hjelp: "Takk for sesongen, med dato for neste sesong.",
             fakta: [["Neste sesong", "kalender"], ["Bestilling", "seng"]] },
  soker:   { hjelp: "Rekruttering av sesongansatte.",
             fakta: [["Søknadsfrist", "kalender"], ["Søknad", "post"]] }
};
export var SESONG_FELT = ["sesongMerke", "sesongTittel", "sesongUnder", "sesongTekst", "sesongFakta1", "sesongFakta2",
                   "sesongDag", "sesongDato", "sesongMaaned"];
export var MENY_FELT = ["menyMerke", "menyTittel", "menyUnder", "menyLinjer", "menyTid", "menyPris"];
export var POST_FELT = ["postOverlinje", "postNavn", "postMeta"];
export var PROGRAM_FELT = ["programTittel", "programPeriode", "karusellUnder", "karusellInfo"];
// Hvilket turforslag fra UT.no som er brukt som eksempel i Turtips («hytte/id», se turNokkel()).
export var TUR_FELT = ["tipsTur"];

// Ikonene er fra Lucide (MIT), som i designsystemet Hyttebestilling. Streken er
// satt til sort direkte, fordi html2canvas tegner SVG uten å arve currentColor.
export var IKON_STI = {
  kalender: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  post:     '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  seng:     '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
  klokke:   '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  sted:     '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  bestikk:  '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  info:     '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  pris:     '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  folk:     '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  sekk:     '<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M8 18h8"/><path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
  buss:     '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  rute:     '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>'
};

// Turkalender og program har ett oppsett fra 8. desember 2026: foto øverst og listen under
// (malKalender()). Listen har ingen maksgrense. Den måles i beregnTurkalender(), og får den ikke
// plass under fotoet, er det for mye til ett bilde. «Stort bilde», med listen i et hvitt kort
// over fotoet, ble fjernet fordi kortet dekket motivet. Ikke legg det inn igjen uten avklaring.

// Eksempelbilder som vises når ingen laster opp eget foto. Ett liggende og
// ett stående trekkes tilfeldig ved hver åpning, aldri samme to ganger på rad.
// Legg til et bilde: legg filen i assets/img/eksempler/ og én linje her.
// Alle er ekte foto med kjent rettighetshaver. Ingen KI-genererte bilder.
// Hyttene har egne eksempelbilder i js/hytter.js.
// «fokus» er motivets plass i bildet, [x, y] i prosent fra venstre og ovenfra. Standardutsnittet
// legger det midt i flaten så langt bildet rekker (se bakgrunn()). Nye bilder bør få et fokuspunkt.
export var EKSEMPELMAPPE = "assets/img/eksempler/";
export var EKSEMPELBILDER = [
  { fil: "vardedugnad-sulebu.jpg",           fotograf: "Daniel Jacobsen", staaende: false, fokus: [73, 62] },
  { fil: "snellingen.jpg",                   fotograf: "Daniel Jacobsen", staaende: false, fokus: [40, 50] },
  { fil: "myrsetra-1.jpg",                   fotograf: "Daniel Jacobsen", staaende: false, fokus: [47, 50] },
  { fil: "myrsetra-2.jpg",                   fotograf: "Daniel Jacobsen", staaende: false, fokus: [22, 50] },
  { fil: "fuglemyrhytta.jpg",                fotograf: "Daniel Jacobsen", staaende: false, fokus: [45, 60] },
  { fil: "fiskepinner-katnosdammen.jpg",     fotograf: "Daniel Jacobsen", staaende: false, fokus: [62, 55] },
  { fil: "seniorbrosjyre-2026.jpg",          fotograf: "Daniel Jacobsen", staaende: true,  fokus: [55, 62] },
  { fil: "femundsmarka-turlederkurs-1.jpg",  fotograf: "Marius Dalseg",   staaende: false, fokus: [60, 60] },
  { fil: "femundsmarka-turlederkurs-2.jpg",  fotograf: "Marius Dalseg",   staaende: false, fokus: [72, 40] },
  { fil: "ostmarka.jpg",                     fotograf: "Marius Dalseg",   staaende: false, fokus: [60, 70] },
  { fil: "huldreheim.jpg",                   fotograf: "Marius Dalseg",   staaende: false, fokus: [55, 60] },
  { fil: "bovelstad.jpg",                    fotograf: "Marius Dalseg",   staaende: false, fokus: [42, 65] },
  { fil: "losbyvassdraget.jpg",              fotograf: "Marius Dalseg",   staaende: false, fokus: [65, 66] },
  { fil: "skog-liggende.jpg",                fotograf: null,              staaende: false, fokus: [50, 50] },
  { fil: "sti-staaende.jpg",                 fotograf: null,              staaende: true,  fokus: [45, 50] },
  // Lagt til 11. september 2026
  { fil: "vettakollen-utsikt.jpg",           fotograf: "Daniel Jacobsen", staaende: false, fokus: [40, 55] },
  { fil: "vettakollen-to.jpg",               fotograf: "Daniel Jacobsen", staaende: false, fokus: [50, 50] },
  { fil: "vettakollen-par.jpg",              fotograf: "Daniel Jacobsen", staaende: false, fokus: [55, 55] },
  { fil: "gressholmen.jpg",                  fotograf: "Daniel Jacobsen", staaende: false, fokus: [45, 50] },
  { fil: "kobberhaughytta-stue.jpg",         fotograf: "Daniel Jacobsen", staaende: false, fokus: [50, 60] },
  { fil: "myrsetra-skog.jpg",                fotograf: "Daniel Jacobsen", staaende: false, fokus: [42, 60] },
  { fil: "fjorden-par.jpg",                  fotograf: "Daniel Jacobsen", staaende: false, fokus: [62, 65] },
  { fil: "liastua-utsikt.jpg",               fotograf: "Daniel Jacobsen", staaende: false, fokus: [22, 60] },
  { fil: "turbotur-liastua.jpg",             fotograf: "Daniel Jacobsen", staaende: false, fokus: [50, 55] },
  { fil: "ulsrudvann.jpg",                   fotograf: "Daniel Jacobsen", staaende: false, fokus: [42, 62] },
  { fil: "vannhuset.jpg",                    fotograf: "Daniel Jacobsen", staaende: false, fokus: [52, 55] },
  // Stående beskjæringer av liggende foto, så de stående oppsettene får variasjon
  { fil: "vettakollen-utsikt-staaende.jpg",  fotograf: "Daniel Jacobsen", staaende: true,  fokus: [55, 55] },
  { fil: "myrsetra-skog-staaende.jpg",       fotograf: "Daniel Jacobsen", staaende: true,  fokus: [40, 70] },
  { fil: "ulsrudvann-staaende.jpg",          fotograf: "Daniel Jacobsen", staaende: true,  fokus: [45, 75] }
];
export var EKSEMPELNOKKEL = "dnt-ukens-turer-eksempel";
export var LOGO = "assets/img/dnt-logo.png";
export var TURBO = "assets/img/turbo.png";

export var MANEDER = ["JANUAR", "FEBRUAR", "MARS", "APRIL", "MAI", "JUNI", "JULI", "AUGUST", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"];
