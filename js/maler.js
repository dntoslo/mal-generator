/* Plakatmalene: turkalender og program (malKalender()) og enkeltmalene på tre nivåer
   (MALER_ARR). Bare html, all utregning skjer i beregn.js. */
import { avsenderMeta, avsenderNavn, datoTekst, detaljerFor, esc, grupperDager, ikon } from "./hjelpere.js";
import { FAKTA_MAKS, GRAD, LOGO, PLASSERINGER, SIGNATURER, TURBO } from "./konstanter.js";
import { state } from "./tilstand.js";

// Turleder, lengde, gradering og påmelding under turmålet. Tom streng uten detaljer.
export function malDetaljer(t) {
  var detaljer = detaljerFor(t);
  if (!detaljer && !t.grad && !t.pamelding) return "";
  var html = '<div class="p-detaljer">';
  if (detaljer) html += '<span class="p-detaljer__tekst">' + esc(detaljer) + '</span>';
  if (t.grad) html += '<span class="p-grad" style="color:' + (GRAD[t.grad] || "#0F0F0F") + '"><span class="p-grad__prikk"></span><span>' + esc(t.grad) + '</span></span>';
  if (t.pamelding) html += '<span class="p-pamelding">Påmelding</span>';
  return html + '</div>';
}

// Dagen foran punktene i listen (14. desember 2026): dagsnavnet i sort og datoen i rødt, uten boks.
// Erstattet det hvite datofeltet med rødt dagbånd, som så ut som et kalenderikon.
function malDagtall(d) {
  return '<div class="p-dagtall"><span class="p-dagtall__dag">' + esc(d.dag) + '</span><span class="p-dagtall__tall">' + esc(d.dato) + '</span></div>';
}

// Listen i turkalender og program (8. desember 2026): én blokk per dag med dagen én gang, og klokkeslettet
// først i hvert punkt, som i karusellen. Har ingen punkter klokkeslett, faller kolonnen bort.
// Samme html måles i beregnTurkalender(), så fotoet kan ta resten av høyden.
export function malDager(rader) {
  var medTid = rader.some(function (t) { return (t.tid || "").trim(); });
  return '<div class="p-dager' + (state.format === "story" ? " p-dager--historie" : "") + '">' +
    grupperDager(rader).map(function (d) {
      return '<div class="p-dag">' + malDagtall(d) + '<div class="p-poster">' + d.poster.map(function (t) {
        return '<div class="p-post">' +
          (medTid ? '<div class="p-post__tid">' + esc(t.tid) + '</div>' : "") +
          '<div class="p-info">' +
            '<div class="p-info__tittel">' + esc(t.tittel) + '</div>' +
            (t.sted ? '<div class="p-info__sted">' + esc(t.sted) + '</div>' : "") +
            malDetaljer(t) +
          '</div></div>';
      }).join("") + '</div></div>';
    }).join("") + '</div>';
}

// Perioden i merkelapp over tittelen, nederst i fotoet i turkalender og program, som på karusellens
// forside. Måles i beregnTurkalender(), så fotoet aldri blir lavere enn stempel og tekst trenger.
// Uten liste fyller fotoet hele bildet, og i historie står teksten da over Instagrams knapper.
export function malHeroTekst(kal, tittelBryt, alene) {
  return '<div class="p-hero__bunn' + (alene && state.format === "story" ? " p-hero__bunn--historie" : "") +
    (state.visTurbo ? " m-innhold--turbo" : "") + '">' +
    malMerke((kal.periode || "").trim()) +
    '<div class="p-tittel' + (tittelBryt ? " p-tittel--bryt" : "") + '">' + esc(kal.tittel) + '</div></div>';
}

// Turbo, Barnas Turlags maskot. Valgfri, står alltid i tillegg til DNT-logoen.
function malTurbo(klasse) {
  if (!state.visTurbo) return "";
  return '<img class="p-turbo ' + (klasse || "") + '" src="' + TURBO + '" alt="Turbo">';
}

// Det røde båndet med nettadresse nederst. Valgfritt, av som standard.
// Logoen står i hvit sirkel også her, siden den røde T-en ellers forsvinner mot rødt.
function malBunn(klasse) {
  if (!state.visBand) return "";
  return '<div class="p-bunn ' + (klasse || "") + '"><span class="p-bunn__logo"><img src="' + LOGO + '" alt="DNT"></span>' +
    '<span class="p-bunn__lenke">' + esc(state.lenke) + '</span></div>';
}

// Turkalender og program har ett oppsett: foto øverst og listen under. Det bruker ordforrådet fra
// Merkelapp og karusellens forside (8. desember 2026): stempel for avsender, perioden i merkelapp
// over tittelen, og listen med én blokk per dag. «Stort bilde», med listen i et hvitt kort over
// fotoet, ble fjernet samme dag fordi kortet dekket motivet. Ikke legg det inn igjen uten avklaring.
export function malKalender(b) {
  return '<div class="p-flate">' +
    '<div class="p-hero">' +
      '<div class="p-foto" data-foto></div><div class="m-scrim m-scrim--nede"></div>' +
      malStempel() + malTurbo("p-turbo--hero") +
      malHeroTekst(b.kal, b.tittelBryt, !b.synlige.length) +
    '</div>' +
    (b.synlige.length ? malDager(b.synlige) : "") +
    malBunn() +
  '</div>';
}

function malMerke(tekst) {
  return tekst ? '<div class="a-merke">' + esc(tekst) + '</div>' : "";
}

// Tittel, kort rød strek og datoen i rødt, som i plakatene til utskrift (14. desember 2026).
// Uten dato står undertittelen rett under tittelen.
function malArrTittel(b) {
  var inn = b.innhold;
  var dato = datoTekst(inn.dato), under = (inn.under || "").trim();
  return '<div class="a-tittel' + (b.tittelBryt ? " a-tittel--bryt" : "") + '">' + esc(inn.tittel) + '</div>' +
    (dato ? '<div class="a-strek"></div><div class="a-dato">' + esc(dato) + '</div>' : "") +
    (under ? '<div class="a-under">' + esc(under) + '</div>' : "");
}

// Fakta med ikon i Plakat, i samme språk som Merkelapp (8. desember 2026). De erstattet rutenettet
// med etikett og verdi, som leste som et skjema. Opptil fire i to kolonner, og en lang verdi får
// hele bredden (b.fakta fra plakatFakta() i beregn.js, som måler denne html-en). Gradering har
// prikk i graderingsfargen.
export function malPlakatFakta(b) {
  if (!b.fakta.length) return "";
  return '<div class="a-fakta">' + b.fakta.map(function (f) {
    var merke = f.ikon ? ikon(f.ikon) : '<span class="a-grad" style="background:' + (f.prikk || "#0F0F0F") + '"></span>';
    return '<div class="a-fakta__rad' + (f.bred ? " a-fakta__rad--bred" : "") + '"><span class="m-ikon">' + merke + '</span>' +
      '<span>' + esc(f.verdi) + '</span></div>';
  }).join("") + '</div>';
}

function malArrTekst(b) {
  return b.innhold.tekst ? '<div class="a-tekst">' + esc(b.innhold.tekst) + '</div>' : "";
}

function malMeny(b) {
  if (!b.innhold.meny.length) return "";
  return '<div class="a-meny">' + b.innhold.meny.map(function (l) {
    return '<div class="a-meny__rad"><span class="a-meny__prikk"></span><span>' + esc(l) + '</span></div>';
  }).join("") + '</div>';
}

// Toppen av Plakat: merkelappen over tittelen når det er en, og datoen på egen linje under
// tittelen (malArrTittel()). Fra 14. desember 2026 har datoen alltid sin egen plass. Før sto den i
// et datofelt ved siden av tittelen, eller som undertittel når merkelappen hadde plassen, og falt
// ut av bildet når både merkelapp og undertittel var fylt ut.
function malArrTopp(b) {
  var merke = b.innhold.merke;
  return '<div class="a-topp' + (merke ? " a-topp--merke" : "") + '">' + malMerke(merke) + '<div class="a-topp__tekst">' + malArrTittel(b) + '</div></div>';
}

// Innholdet under fotoet i Plakat. Samme html måles i beregnEnkelt(), så fotoet kan ta resten.
export function malPlakatInnhold(b) {
  return '<div class="a-innhold a-innhold--fyll">' + malArrTopp(b) + malMeny(b) + malPlakatFakta(b) + malArrTekst(b) + "</div>";
}

// Stempelet med logo, avsenderens navn og høyde. Står øverst til venstre i Merkelapp, Plakat,
// turkalender og program, eller nederst når teksten står øverst. Den eneste logoen i de organiske innleggene.
export function malStempel(klasse) {
  var navn = avsenderNavn();
  if (!state.visMerke || !navn) return "";
  var meta = avsenderMeta();
  return '<div class="m-stempel ' + (klasse || "") + '"><img src="' + LOGO + '" alt="DNT">' +
    '<div class="m-stempel__tekst"><span class="m-stempel__navn">' + esc(navn) + '</span>' +
    (meta ? '<span class="m-stempel__meta">' + esc(meta) + '</span>' : "") + '</div></div>';
}

function malIkonFakta(b) {
  var fakta = b.innhold.fakta.slice(0, FAKTA_MAKS.merkelapp);
  if (!fakta.length) return "";
  return '<div class="m-fakta">' + fakta.map(function (f) {
    var merke = f.ikon ? '<span class="m-ikon">' + ikon(f.ikon) + '</span>'
      : '<span class="m-prikk" style="background:' + (f.prikk || "#0F0F0F") + '"></span>';
    return '<div class="m-fakta__rad">' + merke + '<span>' + esc(f.verdi) + '</span></div>';
  }).join("") + '</div>';
}

function malBandNede() {
  return state.visBand ? '<div class="m-band">' + malBunn() + '</div>' : "";
}

export var MALER_ARR = {
  merkelapp: function (b) {
    var pl = PLASSERINGER[state.plassering] ? state.plassering : "nede";
    var inn = b.innhold;
    // Datoen står i hvitt rett under tittelen, uten strek (14. desember 2026).
    var dato = datoTekst(inn.dato), under = (inn.under || "").trim();
    return '<div class="m-flate">' +
      '<div class="p-foto p-foto--fyll" data-foto></div>' +
      '<div class="m-scrim m-scrim--' + (pl === "oppe" ? "oppe" : "nede") + '"></div>' +
      malStempel(pl === "oppe" ? "m-stempel--nede" : "") +
      malTurbo("p-turbo--band") +
      '<div class="m-innhold m-innhold--' + pl + (state.visTurbo ? " m-innhold--turbo" : "") + '">' +
        malMerke(inn.merke) +
        '<div class="m-tittel' + (b.tittelBryt ? " m-tittel--bryt" : "") + '">' + esc(inn.tittel) + '</div>' +
        (dato ? '<div class="m-dato">' + esc(dato) + '</div>' : "") +
        (under ? '<div class="m-under">' + esc(under) + '</div>' : "") +
        malIkonFakta(b) +
        (b.ekstra || "") +
      '</div>' +
      malBandNede() +
    '</div>';
  },
  plakat: function (b) {
    return '<div class="a-flate">' +
      '<div class="a-foto a-foto--topp">' +
        '<div class="p-foto" data-foto></div>' + malStempel() + malTurbo("p-turbo--fotoflate") +
      '</div>' +
      malPlakatInnhold(b) +
      malBunn() +
    '</div>';
  },
  postkort: function (b) {
    var s = b.sig;
    var v = SIGNATURER[state.signatur] ? state.signatur : "a";
    // Sesong, Arrangement, Turtips og Meny på Postkort-nivå har ellers ingen avsender i bildet.
    // Navnet står da som overlinje øverst (16. oktober 2026). Postkort-malen har
    // navnet i signaturen allerede.
    var navn = state.mal !== "postkort" ? avsenderNavn() : "";
    var avsender = navn ? '<div class="s-avsender-scrim"></div><div class="s-avsender">' + esc(navn.toUpperCase()) + "</div>" : "";
    if (v === "c") {
      // Får ikke navn og meta plass side om side, står meta under navnet (b.cUnder).
      // Side om side står de i samme rad, så meta følger grunnlinjen til navnet og ikke
      // midten av hele blokken med overlinjen (19. oktober 2026).
      var meta = s.metaLinjer.length ? '<div class="s-c__meta' + (b.cUnder ? " s-c__meta--under" : "") + '">' +
        s.metaLinjer.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join("") + '</div>' : "";
      var navnC = '<span class="s-navn s-navn--c' + (b.tittelBryt ? " s-navn--bryt" : "") + '">' + esc(s.navn) + '</span>';
      return '<div class="s-flate s-flate--c">' +
        '<div class="s-c__foto"><div class="p-foto" data-foto></div>' + avsender + "</div>" +
        '<div class="s-c__bunn"><div class="s-c__venstre">' +
          (s.over ? '<span class="s-over s-over--rod s-over--liten">' + esc(s.over) + '</span>' : "") +
          (b.cUnder ? navnC + meta : '<div class="s-c__rad">' + navnC + meta + '</div>') +
        '</div></div>' +
      '</div>';
    }
    if (v === "b") {
      return '<div class="s-flate">' +
        '<div class="p-foto p-foto--fyll" data-foto></div>' + avsender +
        '<div class="s-b"><img src="' + LOGO + '" alt="DNT"><div class="s-b__tekst">' +
          (s.over ? '<span class="s-over s-over--rod s-over--liten">' + esc(s.over) + '</span>' : "") +
          '<span class="s-navn s-navn--b">' + esc(s.navn) + '</span>' +
          (s.meta ? '<span class="s-meta s-meta--b">' + esc(s.meta) + '</span>' : "") +
        '</div></div>' +
        malTurbo("p-turbo--band") + malBandNede() +
      '</div>';
    }
    return '<div class="s-flate">' +
      '<div class="p-foto p-foto--fyll" data-foto></div><div class="s-scrim"></div>' + avsender +
      '<div class="s-a' + (state.visTurbo ? " m-innhold--turbo" : "") + '">' +
        (s.over ? '<span class="s-over">' + esc(s.over) + '</span>' : "") +
        '<span class="s-navn s-navn--a' + (b.tittelBryt ? " s-navn--bryt" : "") + '">' + esc(s.navn) + '</span>' +
        (s.meta ? '<span class="s-meta">' + esc(s.meta) + '</span>' : "") +
      '</div>' +
      malTurbo("p-turbo--band") + malBandNede() +
    '</div>';
  }
};
