/* Innholdet i enkeltmalene (arrangement, turtips, sesong og meny) og
   signaturen på Postkort-nivå. */
import { avsenderMeta, avsenderMetaLinjer, avsenderNavn, datoTekst } from "./hjelpere.js";
import { ARR_INFO, GRAD, SESONG_TYPER, TIPS_INFO } from "./konstanter.js";
import { state } from "./tilstand.js";

// Et tekstfelt fra skjemaet, uten mellomrom rundt. Tomt felt gir "".
function tekstFra(felt) {
  return String(state[felt] || "").trim();
}

// Uten etikett må fristen si hva den er: «Torsdag 24. september» blir «Påmelding innen torsdag
// 24. september» i bildet. Står det allerede i teksten, brukes den som den er.
function fristTekst(v) {
  if (/påmeld|frist|innen|senest/i.test(v)) return v;
  return "Påmelding innen " + v.charAt(0).toLowerCase() + v.slice(1);
}

// Innholdet i enkeltplakaten, samlet så malene ikke trenger å vite hvilken mal det er.
// info er etikett og verdi til forslaget til posttekst. fakta er opptil to linjer med ikon til
// Merkelapp, og faktaAlle er alle opplysningene med ikon i rekkefølgen de vises. Plakat viser de
// fire første (FAKTA_MAKS, 8. desember 2026), resten står bare i postteksten.
function innholdArrangement() {
  var s = state;
  var felt = ARR_INFO.filter(function (par) {
    if (!tekstFra(par[0])) return false;
    // Feltene som ikke hører til typen skjules, selv om de har innhold fra før.
    var f = par[0];
    if (f === "arrPris" || f === "arrFrist") return s.arrType === "kurs";
    if (f === "arrTaMed" || f === "arrServering") return s.arrType === "dugnad";
    if (f === "arrPasserFor") return s.arrType !== "dugnad";
    return true;
  });
  var info = felt.map(function (par) { return { etikett: par[1], verdi: tekstFra(par[0]) }; });
  var faktaAlle = felt.map(function (par) {
    var v = tekstFra(par[0]);
    return { felt: par[0], etikett: par[1], ikon: par[2], verdi: par[0] === "arrFrist" ? fristTekst(v) : v };
  });
  // Merkelapp viser bare tid og sted, de andre feltene er skjult i skjemaet på det nivået.
  var fakta = faktaAlle.filter(function (f) { return f.felt === "arrTid" || f.felt === "arrSted"; });
  return {
    tittel: s.arrTittel, under: s.arrUnder, tekst: s.arrTekst, info: info, fakta: fakta, faktaAlle: faktaAlle, meny: [],
    dato: { dag: s.arrDag, dato: s.arrDato, maaned: s.arrMaaned }, merke: ""
  };
}

function innholdTurtips() {
  var s = state;
  var info = TIPS_INFO.filter(function (par) { return tekstFra(par[0]); })
    .map(function (par) {
      var verdi = tekstFra(par[0]);
      var grad = par[0] === "tipsGrad";
      return { etikett: par[1], verdi: verdi, farge: grad ? (GRAD[verdi] || "") : "" };
    });
  var fakta = [];
  var lengde = [tekstFra("tipsLengde"), tekstFra("tipsVarighet")].filter(Boolean).join(", ");
  if (lengde) fakta.push({ etikett: "Lengde", ikon: "rute", verdi: lengde });
  if (tekstFra("tipsGrad")) fakta.push({ etikett: "Gradering", prikk: GRAD[s.tipsGrad] || "", verdi: s.tipsGrad });
  // Etter lengde og gradering kommer resten i rekkefølgen fra skjemaet.
  var resten = TIPS_INFO.slice(3).filter(function (par) { return tekstFra(par[0]); })
    .map(function (par) { return { etikett: par[1], ikon: par[2], verdi: tekstFra(par[0]) }; });
  return { tittel: s.tipsTittel, under: s.tipsUnder, tekst: s.tipsTekst, info: info, fakta: fakta, faktaAlle: fakta.concat(resten), meny: [], dato: null, merke: "Turtips" };
}

function innholdSesong() {
  var s = state;
  var def = SESONG_TYPER[s.sesongType].fakta;
  var info = [], fakta = [];
  ["sesongFakta1", "sesongFakta2"].forEach(function (felt, i) {
    var v = tekstFra(felt);
    if (!v) return;
    info.push({ etikett: def[i][0], verdi: v });
    fakta.push({ etikett: def[i][0], ikon: def[i][1], verdi: v });
  });
  var dato = (s.sesongDag && tekstFra("sesongDato")) ? { dag: s.sesongDag, dato: tekstFra("sesongDato"), maaned: s.sesongMaaned } : null;
  return { tittel: s.sesongTittel, under: s.sesongUnder, tekst: s.sesongTekst, info: info, fakta: fakta, faktaAlle: fakta, meny: [], dato: dato, merke: tekstFra("sesongMerke") };
}

function innholdMeny() {
  var s = state;
  var info = [], fakta = [];
  if (tekstFra("menyTid")) { info.push({ etikett: "Servering", verdi: tekstFra("menyTid") }); fakta.push({ etikett: "Servering", ikon: "klokke", verdi: tekstFra("menyTid") }); }
  if (tekstFra("menyPris")) { info.push({ etikett: "Pris", verdi: tekstFra("menyPris") }); fakta.push({ etikett: "Pris", ikon: "bestikk", verdi: tekstFra("menyPris") }); }
  var meny = String(s.menyLinjer || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6);
  return { tittel: s.menyTittel, under: s.menyUnder, tekst: "", info: info, fakta: fakta, faktaAlle: fakta, meny: meny, dato: null, merke: tekstFra("menyMerke") };
}

export function innholdFor(mal) {
  if (mal === "arrangement") return innholdArrangement();
  if (mal === "turtips") return innholdTurtips();
  if (mal === "sesong") return innholdSesong();
  if (mal === "meny") return innholdMeny();
  return { tittel: "", under: "", tekst: "", info: [], fakta: [], faktaAlle: [], meny: [], dato: null, merke: "" };
}

// Teksten i postkortsignaturen. Postkort-malen bruker hyttas navn, høyde og område
// når feltene er tomme. De andre malene bruker merkelapp, tittel og undertittel.
export function signaturFor(inn) {
  if (state.mal === "postkort") {
    return {
      over: tekstFra("postOverlinje"),
      navn: tekstFra("postNavn") || avsenderNavn() || (state.avsender === "hytte" ? "Velg hytte" : "Stedsnavn"),
      meta: tekstFra("postMeta") || avsenderMeta(),
      // Postkortet med lys kant viser høyde og område på hver sin linje.
      metaLinjer: tekstFra("postMeta") ? [tekstFra("postMeta")] : avsenderMetaLinjer()
    };
  }
  var over = inn.merke || datoTekst(inn.dato);
  var meta = underEllerDato(inn) || (inn.fakta[0] ? inn.fakta[0].verdi : "");
  return { over: over, navn: inn.tittel, meta: meta, metaLinjer: meta ? [meta] : [] };
}

// Undertittelen i postkortsignaturen, eller datoen når merkelappen står som overlinje. Ellers
// forsvinner f.eks. bookingdatoen fra bildet (16. oktober 2026). Gjelder bare Postkort-nivået fra
// 14. desember 2026. Merkelapp og Plakat har datoen på egen linje (malArrTittel() i maler.js).
function underEllerDato(inn) {
  return (inn.under || "").trim() || (inn.merke ? datoTekst(inn.dato) : "");
}
