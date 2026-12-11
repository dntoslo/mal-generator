/* Plakater til utskrift (11. desember 2026): Arrangement, Åpen hytte, Bli medlem og Oppslag
   i A-format (1080 × 1527 px, likt for A4 og A3). beregnUtskrift() regner ut størrelser og
   utsnitt, malUtskrift() lager html-en, og sjekkUtskrift() ser om teksten fikk plass.
   Hver plakat har faste tekstplasser og to oppsett (UT_OPPSETT), begge bygget på DNTs egne grep
   i Brand Book 2.0 (skisse runde 8, H og I): «ark» med teksten midtstilt på lys beige og bildet
   under, og «foto» med foto over hele arket. Logoen står midtstilt øverst med navnet under.
   Klistremerket med stiplet kant bærer det ene som skal ropes ut, stedsmerket stedet, og hyttene
   har kartnålen med navnet i «foto». */
import { bakgrunn, bildeMal } from "./bilder.js";
import { avsenderMeta, avsenderNavn, esc, utsnittNokkel, valgtHytte } from "./hjelpere.js";
import { FORMATER, LOGO, MEDLEM_ADRESSE, MEDLEM_LENKE, PAYOFF, UT_MAKS_PUNKTER, UT_MERKEFARGER, UT_OPPSETT, UT_TITTELFONT, UT_TITTELSPORING } from "./konstanter.js";
import { maalBredde, maalHoyde } from "./maaling.js";
import { qrBilde } from "./qr.js";
import { state } from "./tilstand.js";

// Målene under må være like i app.css: margen på hver side av teksten, luften mellom teksten og
// bildet i «ark», plassen under bildet (med og uten fotografens navn), og margen og polstringen
// til den beige boksen i oppslaget over foto.
var KANT = 72, LUFT = 62, BUNN = 87, BUNN_UTEN_KRED = 72, KORT_KANT = 56, KORT_POLSTRING = 52;
// Bildet i «ark» tar det teksten ikke trenger, men blir aldri lavere enn dette. Bli medlem har
// QR-koden og klistremerket over hverandre i bildet, og oppslaget har mer tekst og tåler et lavere bilde.
var MIN_FOTO = 520, MIN_FOTO_QR = 640, MIN_FOTO_OPPSLAG = 380;
// Boksen i oppslaget over foto må slutte under logoen øverst.
var KORT_MAKS = 1527 - 64 - 232;

// Tittelens størrelse: først én linje fra største til minste størrelse, så to linjer.
// [én linje fra, én linje til, to linjer fra, to linjer til]. Tallene er fra skissene.
var TITTEL = {
  ark:         [156, 120, 122, 84],
  arkOppslag:  [96, 88, 90, 64],
  foto:        [160, 120, 128, 88],
  fotoOppslag: [84, 70, 72, 56]
};

// Klistremerket er en sirkel på 280 px med stiplet kant 15 px inn (122 px fra midten). Teksten må stå innenfor
// kanten, og jo flere linjer, jo smalere er sirkelen der den øverste og nederste linjen står.
var MERKE_FONT = '700 {px}px "ABC Social Extended"', MERKE_SPORING = -0.015, MERKE_LINJE = 1.08;
var MERKE_RADIUS = 122, MERKE_LUFT = 10, MERKE_PX = [40, 36, 32, 28, 26];

// Kartnålen kan stå her, i prosent av arket: ikke oppå logoen øverst og ikke nederst i teksten.
var PIN_X = [16, 84], PIN_Y = [33, 80];

function tekstFra(felt) {
  return String(state[felt] || "").trim();
}

export function utOppsett() {
  return UT_OPPSETT[state.utOppsett] ? state.utOppsett : "ark";
}

// Fargen på klistremerket: lys rød, eller den lyse sesongfargen.
export function merkeFarge(nokkel) {
  return UT_MERKEFARGER[nokkel || state.farge] || UT_MERKEFARGER.rod;
}

// Linjene i punktfeltet til oppslaget, uten tomme linjer.
export function oppslagPunkter() {
  return String(state.utOppPunkter || "").split("\n")
    .map(function (l) { return l.trim(); }).filter(Boolean);
}

// Tekstene i plakaten. Arrangement og Åpen hytte har de samme plassene: tittel, dato, én linje,
// én kort setning og klistremerket. Arrangementet har også stedet. Bli medlem har QR-kode i
// stedet for dato, og oppslaget har punkter og takken i et avlangt klistremerke.
function innhold() {
  var mal = state.mal;
  if (mal === "utOppslag") {
    return { tittel: tekstFra("utOppTittel"), punkter: oppslagPunkter().slice(0, UT_MAKS_PUNKTER),
             merke: tekstFra("utOppTakk"), merkeBred: true, qr: false };
  }
  if (mal === "utMedlem") {
    return { tittel: tekstFra("utMedlemTittel"), linje: tekstFra("utMedlemLinje"), merke: tekstFra("utMedlemMerke"), qr: true };
  }
  if (mal === "utApenHytte") {
    return { dato: tekstFra("utHytteDato"), tittel: tekstFra("utHytteTittel"), linje: tekstFra("utHytteLinje"),
             setning: tekstFra("utHytteSetning"), merke: tekstFra("utHytteMerke"), qr: false };
  }
  return { dato: tekstFra("utArrDato"), tittel: tekstFra("utArrTittel"), linje: tekstFra("utArrLinje"),
           sted: tekstFra("utArrSted"), setning: tekstFra("utArrSetning"), merke: tekstFra("utArrMerke"), qr: false };
}

/* ---------- Størrelsen på tittelen og klistremerket ---------- */

function tekstBredde(tekst, px, font, sporing) {
  return maalBredde(tekst, font, px) + tekst.length * sporing * px;
}

// Brikkene teksten kan deles i. Nettleseren deler ved mellomrom og etter bindestrek.
function brikker(tekst) {
  var ut = [];
  tekst.split(/\s+/).filter(Boolean).forEach(function (ord) {
    (ord.match(/[^-]+-*|-+/g) || [ord]).forEach(function (del, i) { ut.push({ tekst: del, mellomrom: i === 0 }); });
  });
  return ut;
}

// Får teksten plass på så mange linjer i denne størrelsen? Linjene fylles fra venstre. Nettleseren
// jevner dem ut etterpå (text-wrap: balance), men bruker aldri flere linjer enn dette.
function passer(deler, px, bredde, maksLinjer, font, sporing) {
  var linjer = 1, linje = "";
  for (var i = 0; i < deler.length; i++) {
    var d = deler[i];
    var forsok = linje ? linje + (d.mellomrom ? " " : "") + d.tekst : d.tekst;
    if (linje && tekstBredde(forsok, px, font, sporing) <= bredde) { linje = forsok; continue; }
    if (linje) linjer += 1;
    linje = d.tekst;
    if (linjer > maksLinjer || tekstBredde(linje, px, font, sporing) > bredde) return false;
  }
  return true;
}

// Største størrelse som får tittelen på én linje, ellers på to. «trang» sier at den ikke får
// plass på to linjer i minste størrelse. Før fontene er lastet måler maalBredde() null, og da
// får tittelen største størrelse til plakaten rendres på nytt.
function tilpassTittel(tekst, bredde, t) {
  var deler = brikker(tekst), px;
  // Litt margin, fordi lerretet og nettleseren ikke måler helt likt.
  var b = bredde * 0.985;
  for (px = t[0]; px >= t[1]; px -= 2) if (passer(deler, px, b, 1, UT_TITTELFONT, UT_TITTELSPORING)) return { px: px, linjer: 1, trang: false };
  for (px = t[2]; px >= t[3]; px -= 2) if (passer(deler, px, b, 2, UT_TITTELFONT, UT_TITTELSPORING)) return { px: px, linjer: 2, trang: false };
  return { px: t[3], linjer: 2, trang: true };
}

// Bredden teksten kan ha i det runde klistremerket når den står på så mange linjer.
function merkeBredde(px, linjer) {
  var halv = linjer * MERKE_LINJE * px / 2;
  if (halv >= MERKE_RADIUS) return 0;
  return 2 * Math.sqrt(MERKE_RADIUS * MERKE_RADIUS - halv * halv) - 2 * MERKE_LUFT;
}

// Største tekst som står innenfor den stiplede kanten, på så få linjer som mulig.
function tilpassMerke(tekst) {
  var deler = brikker(tekst);
  for (var i = 0; i < MERKE_PX.length; i++) {
    for (var linjer = 1; linjer <= 4; linjer++) {
      var bredde = merkeBredde(MERKE_PX[i], linjer);
      if (bredde > 0 && passer(deler, MERKE_PX[i], bredde * 0.97, linjer, MERKE_FONT, MERKE_SPORING)) {
        return { px: MERKE_PX[i], bredde: Math.floor(bredde), trang: false };
      }
    }
  }
  var minst = MERKE_PX[MERKE_PX.length - 1];
  return { px: minst, bredde: Math.floor(merkeBredde(minst, 3)), trang: true };
}

/* ---------- Kartnålen ---------- */

function klem(v, grense) { return Math.max(grense[0], Math.min(grense[1], v)); }

// Hyttene har kartnålen med navnet i «foto», i Arrangement og Åpen hytte. Den står på et punkt
// i bildet og følger utsnittet: først bildets fokuspunkt, og så dit brukeren drar den. Et
// eksempelbilde som ikke viser hytta utenfra, har ikke noe å peke på, og da er den skjult.
function pinFor(b, bg) {
  var h = valgtHytte();
  if (!h || b.oppsett !== "foto" || (b.mal !== "utApenHytte" && b.mal !== "utArrangement")) return null;
  var skjult = Boolean(b.eksempel && b.eksempel.rolle && b.eksempel.rolle !== "oversikt");
  if (!state.utPin || skjult) return { vises: false, skjult: skjult };
  var satt = state.utPinPos && state.utPinPos.for === b.bilde ? state.utPinPos : null;
  var ix = satt ? satt.x : bg.fokus[0], iy = satt ? satt.y : bg.fokus[1];
  var x = 50, y = 50;
  if (bg.flate) {
    x = (bg.flate.x + ix / 100 * bg.flate.b) / b.fmt.bredde * 100;
    y = (bg.flate.y + iy / 100 * bg.flate.h) / b.fmt.hoyde * 100;
  }
  return { vises: true, skjult: false, navn: h.kortnavn, x: klem(x, PIN_X), y: klem(y, PIN_Y) };
}

// Kartnålen flyttet til et punkt på arket (i prosent), gjort om til et punkt i bildet. Brukes av
// dragingen og gliderne. Svarer null før bildet er målt.
export function pinPaaArket(b, x, y) {
  if (!b || !b.flate || !b.pin || !b.pin.vises) return null;
  x = klem(x, PIN_X);
  y = klem(y, PIN_Y);
  return {
    x: Math.round((x / 100 * b.fmt.bredde - b.flate.x) / b.flate.b * 10000) / 100,
    y: Math.round((y / 100 * b.fmt.hoyde - b.flate.y) / b.flate.h * 10000) / 100,
    for: b.bilde
  };
}
export var PIN_GRENSER = { x: PIN_X, y: PIN_Y };

/* ---------- Utregning ---------- */

// «ark» bruker det liggende eksempelbildet og «foto» det stående, uansett hvor høyt bildet blir.
// Ellers ville bildet byttes når tittelen går over to linjer og bildeflaten blir lavere.
function fotoKilde(staaende) {
  if (state.egetBilde) return { bilde: state.bilde, eksempel: null };
  return staaende ? { bilde: state.bildeStaaende, eksempel: state.eksempel.staaende }
                  : { bilde: state.bilde, eksempel: state.eksempel.liggende };
}

export function beregnUtskrift() {
  var s = state;
  var fmt = FORMATER[s.format] && FORMATER[s.format].pdf ? FORMATER[s.format] : FORMATER.a4;
  var oppsett = utOppsett();
  var oppslag = s.mal === "utOppslag";
  var foto = oppsett === "foto";
  var inn = innhold();

  // I oppslaget over foto står tittelen i den beige boksen, som er smalere enn arket.
  var bredde = fmt.bredde - 2 * (foto && oppslag ? KORT_KANT + KORT_POLSTRING : KANT);
  var tittel = tilpassTittel(inn.tittel, bredde, TITTEL[oppsett + (oppslag ? "Oppslag" : "")]);
  var merke = inn.merke && !inn.merkeBred ? tilpassMerke(inn.merke) : null;

  var kilde = fotoKilde(foto);
  // Det finnes ingen tekst til innlegget her, så fotografen står på plakaten.
  var fotograf = kilde.eksempel ? (kilde.eksempel.fotograf || "") : (s.egetBilde ? tekstFra("utFotograf") : "");

  var vars = {
    "--bredde": fmt.bredde + "px", "--hoyde": fmt.hoyde + "px",
    "--u-tittel-size": tittel.px + "px",
    "--u-klistre-bg": merkeFarge()
  };
  if (merke) {
    vars["--u-klistre-size"] = merke.px + "px";
    vars["--u-klistre-bredde"] = merke.bredde + "px";
  }

  var b = {
    utskrift: true, mal: s.mal, nivaa: "", oppsett: oppsett,
    fmt: fmt, synlige: [], forMange: false,
    innhold: inn, tittelBryt: tittel.linjer > 1, tittelTrang: tittel.trang,
    merkeTrang: Boolean(merke && merke.trang),
    qr: inn.qr ? qrBilde(MEDLEM_LENKE) : "",
    kred: fotograf ? "Foto: " + fotograf : "",
    bilde: kilde.bilde, eksempel: kilde.eksempel,
    u: { x: 50, y: 50, z: 100 }, forstorrelse: 0, langside: 0,
    trangt: false, tett: false, liggende: false, flate: null, pin: null,
    vars: vars
  };

  // I «ark» har teksten sin naturlige høyde, og bildet tar resten. Høyden må være kjent her,
  // fordi utsnittet regnes ut i px for bildeflaten (bakgrunn()).
  var fotoB = fmt.bredde, fotoH = fmt.hoyde;
  if (!foto) {
    var minFoto = oppslag ? MIN_FOTO_OPPSLAG : inn.qr && inn.merke ? MIN_FOTO_QR : MIN_FOTO;
    var ledig = fmt.hoyde - LUFT - (b.kred ? BUNN : BUNN_UTEN_KRED);
    var toppH = maalHoyde(malTopp(b), vars);
    // Oppslaget har et tettere trinn for lange lister, før skjemaet sier at det er for mye.
    if (oppslag && ledig - toppH < minFoto) { b.tett = true; toppH = maalHoyde(malTopp(b), vars); }
    b.trangt = ledig - toppH < minFoto;
    fotoB = fmt.bredde - 2 * KANT;
    fotoH = Math.max(minFoto, ledig - toppH);
    vars["--u-foto-h"] = fotoH + "px";
  } else if (oppslag) {
    var kortH = maalHoyde(malKort(b), vars);
    if (kortH > KORT_MAKS) { b.tett = true; kortH = maalHoyde(malKort(b), vars); }
    b.trangt = kortH > KORT_MAKS;
  }
  var bg = bakgrunn(b.bilde, fotoB, fotoH, s.utsnitt[utsnittNokkel()] || { x: null, y: null, z: 100 });
  vars["--bg-str"] = bg.bgStr;
  vars["--bg-pos"] = bg.bgPos;
  b.u = bg.u;
  b.forstorrelse = bg.forstorrelse;
  b.langside = bg.langside;
  b.flate = bg.flate;
  b.pin = pinFor(b, bg);
  // Et liggende bilde over et stående ark viser bare en smal stripe av motivet. Skjemaet sier fra.
  var maal = bildeMal[b.bilde];
  b.liggende = foto && Boolean(maal && maal.w > maal.h * 1.1);
  return b;
}

/* ---------- Maler ---------- */

// Gnistene ved klistremerket er tre vanlige streker (.u-gnist i app.css). Som SVG falt de ut i
// eksporten, fordi klistremerket er rotert. Dråpen i kartnålen har fargen rett i SVG-en, fordi
// html2canvas ikke arver den fra stilarket.
var GNIST = '<span class="u-gnist"><span class="u-gnist__a"></span><span class="u-gnist__b"></span><span class="u-gnist__c"></span></span>';
var DRAAPE = '<svg width="150" height="204" viewBox="0 0 100 136" aria-hidden="true"><path d="M50 136C50 136 0 88 0 50A50 50 0 1 1 100 50C100 88 50 136 50 136Z" fill="#D82D20"/></svg>';

// Løpende tekst. Ord med bindestrek holdes samlet, så linjen ikke slutter med «DNT-».
function tekst(t) {
  return esc(t).replace(/[^\s-]+(?:-[^\s-]+)+/g, function (ord) { return '<span class="u-hel">' + ord + '</span>'; });
}

// Logoen midtstilt øverst, rund og uendret, med avsenderens navn under. Med kartnål eller rødt
// stedsmerke står navnet der, og da står logoen alene.
function malAvsender(bareLogo) {
  var navn = bareLogo ? "" : avsenderNavn(), meta = navn ? avsenderMeta() : "";
  return '<div class="u-avsender"><img class="u-logo" src="' + LOGO + '" alt="DNT">' +
    (navn ? '<span class="u-avsender__navn">' + esc(navn) + '</span>' : "") +
    (meta ? '<span class="u-avsender__meta">' + esc(meta) + '</span>' : "") +
  '</div>';
}

function malTittel(b) {
  return '<div class="u-tittel' + (b.tittelBryt ? " u-tittel--bryt" : "") + '">' + esc(b.innhold.tittel) + '</div>';
}

// Datoen i rødt (hvit på foto), linjen og den korte setningen. Kalenderikonet (datofeltet)
// brukes ikke i plakatene til utskrift (Daniel, 11. desember 2026). I «ark» står stedet i
// stedsmerket på bildet, i «foto» på egen linje.
function malFakta(b, medSted) {
  var inn = b.innhold;
  return '<div class="u-fakta">' +
    (inn.dato ? '<div class="u-dato">' + esc(inn.dato) + '</div>' : "") +
    (inn.linje ? '<div class="u-linje">' + tekst(inn.linje) + '</div>' : "") +
    (medSted && inn.sted ? '<div class="u-linje">' + tekst(inn.sted) + '</div>' : "") +
    (inn.setning ? '<div class="u-setning">' + tekst(inn.setning) + '</div>' : "") +
  '</div>';
}

// Stedsmerket (Tag i Brand Book 2.0): hvit eller rød pille med liten spiss ned. Det som står
// før første komma, er uthevet. Spissen er et eget element, ikke ::after, for eksportens skyld.
function malTag(t, rod) {
  var komma = t.indexOf(",");
  var html = komma < 0 ? '<b>' + esc(t) + '</b>' : '<b>' + esc(t.slice(0, komma + 1)) + '</b>' + esc(t.slice(komma + 1));
  return '<div class="u-tag' + (rod ? " u-tag--rod" : "") + '"><span class="u-tag__spiss"></span><span class="u-tag__tekst">' + html + '</span></div>';
}

// Klistremerket med stiplet kant: rundt i Arrangement, Åpen hytte og Bli medlem, avlangt med
// takken i oppslaget.
function malMerke(b) {
  var inn = b.innhold;
  if (!inn.merke) return "";
  return '<div class="u-klistre' + (inn.merkeBred ? " u-klistre--bred" : "") + '"><span class="u-klistre__kant"></span>' +
    '<span class="u-klistre__tekst">' + tekst(inn.merke) + '</span>' + GNIST + '</div>';
}

function malQr(b) {
  return '<div class="u-qr"><img src="' + b.qr + '" alt="QR-kode til ' + MEDLEM_ADRESSE + '"><span class="u-qr__adr">' + MEDLEM_ADRESSE + '</span></div>';
}

function malKred(b) {
  return b.kred ? '<span class="u-kred">' + esc(b.kred) + '</span>' : "";
}

// Punktene i oppslaget står i to kolonner med røde tall. Et punkt som blir alene i siste rad,
// står midt under de andre.
function malPunkter(b) {
  var p = b.innhold.punkter;
  return '<div class="u-punkter' + (b.tett ? " u-punkter--tett" : "") + '">' + p.map(function (t, i) {
    var alene = p.length % 2 === 1 && i === p.length - 1;
    return '<div class="u-punkt' + (alene ? " u-punkt--alene" : "") + '"><span class="u-punkt__tall">' + (i + 1) + '</span>' +
      '<span class="u-punkt__tekst">' + tekst(t) + '</span></div>';
  }).join("") + '</div>';
}

// Teksten over bildet i «ark». Samme html måles i beregnUtskrift(), så bildet kan ta resten.
function malTopp(b) {
  return '<div class="u-topp">' + malAvsender(false) + malTittel(b) + '<div class="u-strek"></div>' +
    (b.mal === "utOppslag" ? malPunkter(b) : malFakta(b, false)) +
  '</div>';
}

// «ark» (skisse H): teksten midtstilt på lys beige, og bildet under med avrundede hjørner.
function malArk(b) {
  var inn = b.innhold;
  return '<div class="u-ark u-ark--ark">' +
    malTopp(b) +
    '<div class="u-bilde' + (inn.qr ? " u-bilde--qr" : "") + '"><div class="p-foto u-bilde__foto" data-foto></div>' +
      (inn.sted ? malTag(inn.sted, false) : "") + malMerke(b) + (inn.qr ? malQr(b) : "") +
    '</div>' +
    malKred(b) +
  '</div>';
}

// Kartnålen (Geopin i Brand Book 2.0): rød dråpe med logoen, og hyttas navn i hvit pille over.
// Plassen er i px, og spissen peker på punktet.
function malPin(b) {
  var x = Math.round(b.pin.x / 100 * b.fmt.bredde), y = Math.round(b.pin.y / 100 * b.fmt.hoyde);
  return '<div class="u-pin" style="left:' + x + 'px;top:' + y + 'px"><span class="u-pin__navn">' + esc(b.pin.navn) + '</span>' +
    '<span class="u-pin__draape">' + DRAAPE + '<img src="' + LOGO + '" alt=""></span></div>';
}

// Den beige boksen i oppslaget over foto (Boks med tekst i Brand Book 2.0), med avsenderen i et
// rødt stedsmerke på kanten og «Turen starter med T» nederst. Måles i beregnUtskrift().
function malKort(b) {
  var h = valgtHytte(), navn = avsenderNavn();
  var merke = navn && h && h.omrade ? navn + ", " + h.omrade : navn;
  return '<div class="u-kort">' + (merke ? malTag(merke, true) : "") + malTittel(b) + '<div class="u-strek"></div>' +
    malPunkter(b) + '<img class="u-payoff" src="' + PAYOFF + '" alt="Turen starter med T"></div>';
}

// «foto» (skisse I): foto over hele arket, logoen øverst og teksten nederst på en myk skygge.
function malFoto(b) {
  var inn = b.innhold, oppslag = b.mal === "utOppslag", pin = Boolean(b.pin && b.pin.vises);
  return '<div class="u-ark u-ark--foto">' +
    '<div class="p-foto p-foto--fyll" data-foto></div>' +
    '<div class="u-skygge"></div>' +
    malAvsender(oppslag || pin) +
    (pin ? malPin(b) : "") + malMerke(b) +
    (oppslag ? malKort(b)
      : '<div class="u-innhold">' + malTittel(b) + '<div class="u-strek"></div>' + malFakta(b, true) + (inn.qr ? malQr(b) : "") + '</div>') +
    malKred(b) +
  '</div>';
}

export function malUtskrift(b) {
  return b.oppsett === "foto" ? malFoto(b) : malArk(b);
}

/* ---------- Plass ---------- */

function bunnAv(el) { return el ? el.offsetTop + el.offsetHeight : 0; }

// Ser etter rendering om teksten fikk plass. Svarer med en advarsel, eller tom tekst.
// offsetTop og offsetHeight er upåvirket av skaleringen i forhåndsvisningen.
export function sjekkUtskrift(p, b) {
  if (b.tittelTrang) return "Tittelen er for lang. Kort den ned, så den får plass på to linjer.";
  if (b.merkeTrang) return "Teksten i klistremerket er for lang. Kort den ned.";
  var oppslag = b.mal === "utOppslag";
  if (b.oppsett !== "foto") {
    if (!b.trangt) return "";
    return oppslag ? "Punktene får ikke plass på arket. Kort ned teksten, eller fjern et punkt."
      : "Teksten tar for mye av arket, og bildet blir for lite. Kort ned teksten.";
  }
  if (oppslag) return b.trangt ? "Punktene får ikke plass på arket. Kort ned teksten, eller fjern et punkt." : "";
  var blokk = p.querySelector(".u-innhold");
  if (!blokk) return "";
  // Teksten vokser oppover og må ikke treffe logoen eller klistremerket øverst.
  var klistre = p.querySelector(".u-klistre");
  var over = Math.max(bunnAv(p.querySelector(".u-avsender")) + 60, klistre ? bunnAv(klistre) + 24 : 0);
  if (blokk.offsetTop < over) return "Teksten får ikke plass på fotoet. Kort ned teksten, eller velg «Beige ark».";
  if (b.pin && b.pin.vises && b.pin.y / 100 * b.fmt.hoyde > blokk.offsetTop - 16) {
    return "Kartnålen står oppå teksten. Dra den høyere opp i bildet.";
  }
  return "";
}
