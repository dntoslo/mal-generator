/* beregn(): størrelser, fotoflate og CSS-variabler for plakaten som skal
   tegnes. Karusellen har sin egen i karusell.js. */
import { aktivtEksempel, bakgrunn, kildeBilde } from "./bilder.js";
import { aktivtNivaa, erKalender, erKarusell, erUtskrift, kalenderData, synligeTurer, valgtFarge } from "./hjelpere.js";
import { innholdFor, signaturFor } from "./innhold.js";
import { beregnKarusell } from "./karusell.js";
import { FAKTA_MAKS, FORMATER, TEKST, TITTELFONT, TITTELSPORING } from "./konstanter.js";
import { maalBredde, maaleElement, maalHoyde, tilpassStorrelse, tilpassToLinjer } from "./maaling.js";
import { malDager, malHeroTekst, malPlakatFakta, malPlakatInnhold, malStempel } from "./maler.js";
import { state } from "./tilstand.js";
import { beregnUtskrift } from "./utskrift.js";

// Det røde båndet nederst er valgfritt. Høyden 88 px finnes bare her og som --band-h i CSS
// (20 px polstring, 48 px logosirkel, 20 px polstring).
export function bandHoyde() {
  return state.visBand ? 88 : 0;
}

// Tittel eller signatur på foto (Merkelapp, Postkort Stor og karusellens forside): én eller to
// linjer innenfor 64 px polstring på hver side, og 300 px smalere når Turbo står nede til høyre.
export function tittelPaaFoto(tekst, bredde, maksPx, minPx) {
  return tilpassToLinjer(tekst, bredde - 128 - (state.visTurbo ? 300 : 0), maksPx, minPx);
}

// Merkelapp-variablene, felles for enkeltmalene og karusellens forside. Instagram legger
// knapper over toppen og bunnen av en historie, derfor mer luft der.
export function merkelappVars(story, band, tittelPx) {
  var farge = valgtFarge();
  return {
    "--a-merke-size": "26px",
    "--merke-bg": farge.bg, "--merke-fg": farge.fg,
    "--m-tittel-size": tittelPx + "px",
    "--m-under-size": "36px",
    "--m-fakta-size": "34px",
    "--m-topp": (story ? 210 : 56) + "px",
    "--m-bunn": ((story ? 340 : 76) + band) + "px",
    "--m-innhold-topp": (story ? 230 : 72) + "px",
    "--m-stempel-bunn": ((story ? 300 : 56) + band) + "px"
  };
}

export function beregn() {
  if (erUtskrift()) return beregnUtskrift();
  if (erKarusell()) return beregnKarusell();
  return erKalender(state.mal) ? beregnTurkalender() : beregnEnkelt();
}

// Fakta med ikon i Plakat står i to kolonner. En verdi som trenger mer enn to linjer i en kolonne,
// får hele bredden, og det samme får en som ellers blir stående alene i raden. Linjene telles i
// måleelementet, der alle først står i hver sin kolonne. Det krever lastede fonter, og plakaten
// rendres på nytt når de er klare.
function plakatFakta(fakta, vars, verdiPx) {
  var ut = fakta.slice(0, FAKTA_MAKS.plakat).map(function (f) { return Object.assign({}, f, { bred: false }); });
  if (!ut.length) return ut;
  var maal = maaleElement(vars);
  maal.innerHTML = '<div class="a-innhold">' + malPlakatFakta({ fakta: ut }) + '</div>';
  var toLinjer = 2 * verdiPx * 1.2;   // linjehøyden er 1,2 i .a-fakta__rad
  Array.prototype.forEach.call(maal.querySelectorAll(".a-fakta__rad"), function (rad, i) {
    ut[i].bred = rad.lastElementChild.offsetHeight > toLinjer + 1;
  });
  var alene = null;   // den som står alene i venstre kolonne så langt
  ut.forEach(function (f) {
    if (f.bred) { if (alene) alene.bred = true; alene = null; }
    else if (alene) alene = null;
    else alene = f;
  });
  if (alene) alene.bred = true;
  return ut;
}

// Enkeltplakaten: arrangement, turtips, sesong, meny eller postkort, på tre
// tekstnivåer (postkort, merkelapp og plakat) i innlegg og historie.
function beregnEnkelt() {
  var s = state;
  var nivaa = aktivtNivaa();
  var fmt = FORMATER[s.format];
  var story = s.format === "story";
  var pad = 64;
  var band = bandHoyde();
  var innhold = innholdFor(s.mal);
  var sig = nivaa === "postkort" ? signaturFor(innhold) : null;

  // Postkort C har foto med lys kant og signaturen under.
  var cTopp = story ? 180 : 44, cBunn = 266, cLuft = story ? 200 : 0;
  var cFotoH = fmt.hoyde - cTopp - cBunn - cLuft;

  // Datofeltet er 184 px, så hele månedsnavnet får plass i 24 px (se docs/design.md).
  var tekstBredde = fmt.bredde - 2 * pad;
  var chip = 184;
  var tittel, sigNavnPx = 0, cUnder = false;
  if (nivaa === "plakat") {
    // Datofeltet står ved siden av tittelen, så bredden er mindre. Med merkelapp er det ikke noe
    // datofelt (malArrTopp()), og tittelen får hele bredden.
    var tittelBredde = innhold.dato && !innhold.merke ? tekstBredde - chip - 36 : tekstBredde;
    tittel = tilpassStorrelse(innhold.tittel, TITTELFONT, TITTELSPORING, tittelBredde, 104, 60);
  } else if (nivaa === "merkelapp") {
    tittel = tittelPaaFoto(innhold.tittel, fmt.bredde, 112, 64);
  } else {
    if (s.signatur === "b") tittel = tilpassStorrelse(sig.navn, TITTELFONT, TITTELSPORING, 740, 46, 32);
    else if (s.signatur === "c") {
      // Navn og meta står side om side når begge får plass (hyttenavn og høyde).
      // Lange titler og undertitler fra Turtips og Sesong får meta under navnet,
      // ellers kolliderer de (15. oktober 2026). Bunnen er 968 px innenfor kanten.
      var metaB = Math.max.apply(null, [0].concat(sig.metaLinjer.map(function (x) { return maalBredde(x, '500 {px}px "ABC Social"', 28); })));
      var vedSiden = Math.min(640, 968 - 24 - metaB);
      var ved = sig.metaLinjer.length ? tilpassStorrelse(sig.navn, TITTELFONT, TITTELSPORING, vedSiden, 112, 72) : null;
      if (ved && !ved.bryt && vedSiden >= 360) tittel = ved;
      else {
        tittel = tilpassStorrelse(sig.navn, TITTELFONT, TITTELSPORING, 900, 112, 56);
        cUnder = sig.metaLinjer.length > 0;
      }
    }
    else tittel = tittelPaaFoto(sig.navn, fmt.bredde, 132, 72);
    sigNavnPx = tittel.px;
  }

  var verdiPx = 30;
  var vars = Object.assign(merkelappVars(story, band, tittel.px), {
    "--bredde": fmt.bredde + "px", "--hoyde": fmt.hoyde + "px",
    "--a-pad": pad + "px", "--a-chip": chip + "px",
    // Luft over og under innholdet i Plakat. Historie har mer nederst, der Instagram legger knapper.
    "--a-innhold-topp": "56px", "--a-innhold-bunn": (story ? 340 : 72) + "px",
    "--a-dag-size": "24px",
    "--a-dato-size": "70px",
    "--a-maaned-size": "24px",
    "--a-tittel-size": tittel.px + "px",
    "--a-under-size": "34px",
    "--a-verdi-size": verdiPx + "px",
    "--a-tekst-size": "30px",
    "--s-navn-size": sigNavnPx + "px",
    "--s-bunn": ((story ? 340 : 72) + band) + "px",
    "--s-bunn-b": ((story ? 300 : 56) + band) + "px",
    "--s-c-topp": cTopp + "px", "--s-c-foto-h": cFotoH + "px",
    "--turbo-h": "200px", "--band-h": band + "px"
  });

  // Plakat: innholdet står rett under fotoet med fast luft, og fotoet tar resten av høyden
  // (16. oktober 2026). Med kort tekst blir fotoet stort. Med lang tekst krymper det, men aldri
  // under 540 px i innlegg og 840 i historie (før var det fast 620 og 1080). Da får også det
  // lengste turforslaget fra UT.no plass. Høyden må være kjent her, fordi utsnittet regnes ut i px.
  var fotoH = story ? 1080 : 620;
  var fakta = nivaa === "plakat" ? plakatFakta(innhold.faktaAlle, vars, verdiPx) : [];
  if (nivaa === "plakat") {
    var innholdH = maalHoyde(malPlakatInnhold({ innhold: innhold, fakta: fakta, tittelBryt: tittel.bryt }), vars);
    fotoH = Math.max(story ? 840 : 540, fmt.hoyde - band - innholdH);
  }
  vars["--a-foto-h"] = fotoH + "px";

  // Fotoflaten. Plakat har foto øverst, postkort C har foto med lys kant, resten fyller flaten.
  var fotoFlate = nivaa === "plakat" ? [fmt.bredde, fotoH]
    : (nivaa === "postkort" && s.signatur === "c") ? [fmt.bredde - 88, cFotoH]
    : [fmt.bredde, fmt.hoyde];
  var bilde = kildeBilde(fotoFlate[0], fotoFlate[1]);
  var bg = bakgrunn(bilde, fotoFlate[0], fotoFlate[1], s.utsnitt[s.format]);
  vars["--bg-str"] = bg.bgStr;
  vars["--bg-pos"] = bg.bgPos;

  return {
    mal: s.mal, nivaa: nivaa, fmt: fmt, u: bg.u, forMange: false, synlige: [],
    forstorrelse: bg.forstorrelse, langside: bg.langside,
    bilde: bilde,
    eksempel: aktivtEksempel(fotoFlate[0], fotoFlate[1]),
    tittelBryt: tittel.bryt,
    cUnder: cUnder,
    innhold: innhold,
    fakta: fakta,
    sig: sig,
    vars: vars
  };
}

// Tekststørrelsene i listen for ett trinn (TEKST i konstanter.js), som CSS-variabler.
function listeVars(trinn) {
  var T = TEKST;
  return {
    "--chip": T.chip[trinn] + "px", "--dag-size": T.dag[trinn] + "px", "--dato-size": T.dato[trinn] + "px",
    "--title-size": T.title[trinn] + "px", "--meta-size": T.meta[trinn] + "px",
    "--detalj-size": T.detalj + "px", "--tid-size": T.tid[trinn] + "px",
    "--rad-luft": T.luft[trinn] + "px"
  };
}

// Turkalender og program: stempel øverst i fotoet, perioden i merkelapp og tittelen nederst,
// og listen under fotoet (8. desember 2026).
function beregnTurkalender() {
  var s = state;
  var fmt = FORMATER[s.format];
  var kal = kalenderData();
  var synlige = synligeTurer();
  var n = Math.max(synlige.length, 1);
  var harDetaljer = kal.liste.some(function (t) { return t.turleder || t.varighet || t.grad || t.pamelding; });
  var story = s.format === "story";
  // Trinnet er startpunktet. Får ikke listen plass, prøves et tettere trinn under.
  var trinn = n <= 4 ? 0 : (n === 5 ? 1 : (n === 6 ? 2 : 3));
  if (harDetaljer) trinn = Math.min(trinn + 1, 3);
  if (story) trinn = Math.max(trinn - 1, 0);

  var band = bandHoyde();
  var mTopp = story ? 210 : 56;
  var farge = valgtFarge();
  // Tittelen har hele bredden innenfor 56 px marg, men 300 px mindre når Turbo står nede til høyre.
  var tittel = tilpassStorrelse(kal.tittel, TITTELFONT, TITTELSPORING, fmt.bredde - 112 - (s.visTurbo ? 300 : 0), 92, 56);
  var vars = Object.assign({
    "--bredde": fmt.bredde + "px", "--hoyde": fmt.hoyde + "px",
    "--tittel-size": tittel.px + "px",
    "--a-merke-size": "26px", "--merke-bg": farge.bg, "--merke-fg": farge.fg,
    "--m-topp": mTopp + "px"
  }, listeVars(trinn));

  // Fotoet er aldri lavere enn stempelet, 24 px luft, merkelapp og tittel og 44 px under
  // trenger, og aldri lavere enn 390 px i innlegg og 640 i historie. Høydene måles, fordi
  // tittelen kan gå over to linjer og stempelet er høyere med høyde og område under navnet.
  var stempelH = maalHoyde(malStempel(), vars);
  var tekstH = maalHoyde(malHeroTekst(kal, tittel.bryt), vars);
  var heroMin = Math.max(story ? 640 : 390, mTopp + (stempelH ? stempelH + 24 : 0) + tekstH + 44);
  // Listen har sin naturlige høyde, og fotoet tar resten. Høyden må være kjent her, fordi
  // utsnittet regnes ut i px for fotoflaten (bakgrunn()). Får ikke listen plass, prøves et
  // tettere trinn. Får den ikke plass på det tetteste heller, er det for mye til ett bilde.
  var plass = fmt.hoyde - band - heroMin, listeH = 0;
  while (synlige.length) {
    listeH = maalHoyde(malDager(synlige), vars);
    if (listeH <= plass || trinn === 3) break;
    trinn += 1;
    Object.assign(vars, listeVars(trinn));
  }
  var heroH = Math.max(heroMin, fmt.hoyde - band - listeH);

  var bilde = kildeBilde(fmt.bredde, heroH);
  var bg = bakgrunn(bilde, fmt.bredde, heroH, s.utsnitt[s.format]);

  return {
    mal: s.mal, kal: kal,
    fmt: fmt, synlige: synlige, trinn: trinn, u: bg.u,
    forstorrelse: bg.forstorrelse, langside: bg.langside,
    forMange: listeH > plass,
    bilde: bilde,
    eksempel: aktivtEksempel(fmt.bredde, heroH),
    tittelBryt: tittel.bryt,
    vars: Object.assign(vars, {
      "--hero-h": heroH + "px",
      "--bg-str": bg.bgStr, "--bg-pos": bg.bgPos,
      "--turbo-h": "200px", "--band-h": band + "px"
    })
  };
}
