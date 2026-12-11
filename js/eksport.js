/* Eksport: PNG med html2canvas fra en skjult 1:1-klone, nedlasting og delingsark.
   I artifacten på claude.ai lagres filene gjennom claude.ai (lagreIArtifact()). */
import { beregn } from "./beregn.js";
import { bildeMal, malBilde } from "./bilder.js";
import { el, renderPlakat } from "./forhandsvisning.js";
import { erKalender, erKarusell, iArtifact, slug, valgtHytte } from "./hjelpere.js";
import { UT_SKALA } from "./konstanter.js";
import { lagPdf } from "./pdf.js";
import { oppdater } from "./render.js";
import { mobilDeling } from "./skjema.js";
import { state } from "./tilstand.js";

export function visFeil(melding) {
  el.feil.textContent = melding;
  el.feil.hidden = !melding;
}

function ventPaaBilde(src) {
  return new Promise(function (resolve) {
    var img = new Image();
    img.onload = function () {
      if (img.decode) img.decode().then(resolve, resolve); else resolve();
    };
    img.onerror = resolve;
    img.src = src;
  });
}

function tilBlob(canvas, type, kvalitet) {
  type = type || "image/png";
  return new Promise(function (resolve, reject) {
    if (!canvas.toBlob) {
      try { resolve(dataUrlTilBlob(canvas.toDataURL(type, kvalitet), type)); } catch (e) { reject(e); }
      return;
    }
    canvas.toBlob(function (blob) { blob ? resolve(blob) : reject(new Error("Kunne ikke lage bildefil")); }, type, kvalitet);
  });
}

function dataUrlTilBlob(url, type) {
  var deler = url.split(","), bin = atob(deler[1]), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: type });
}

function lastNedBlob(blob, filnavn) {
  var url = URL.createObjectURL(blob);
  var stotterNedlasting = "download" in HTMLAnchorElement.prototype;
  if (stotterNedlasting) {
    var a = document.createElement("a");
    a.href = url; a.download = filnavn; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  } else {
    var vindu = window.open(url, "_blank");
    if (!vindu) throw new Error("Nettleseren blokkerte åpning av bildet. Tillat popup-vinduer og prøv igjen.");
    visFeil("Bildet åpnet i en ny fane. Hold inne på bildet og velg «Lagre bilde».");
  }
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
}

function filnavn(b) {
  var h = valgtHytte();
  var forst = h ? h.id : slug(state.turlag);
  // Plakatene til utskrift: «plakat-leirvassbu-apen-hytte».
  if (b.utskrift) return ["plakat", forst, slug(b.innhold.tittel)].filter(Boolean).join("-");
  if (erKalender(b.mal)) return b.mal + "-" + forst;
  var tittel = b.nivaa === "postkort" ? b.sig.navn : b.innhold.tittel;
  return b.mal + "-" + (h ? forst + "-" : "") + slug(tittel);
}

function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// Venter til malBilde() har målt bildet, så bakgrunnsstørrelsen er riktig før eksport.
async function ventPaaMaal(src) {
  malBilde(src);
  for (var i = 0; i < 100 && !bildeMal[src]; i++) await vent(20);
}

// Tegner plakaten slik den står i forhåndsvisningen nå, fra en skjult 1:1-klone, så
// forhåndsvisningen ikke blinker og skaleringen ikke påvirker målene. Skalaen er 1 for bildene
// til sosiale medier og UT_SKALA for plakatene til utskrift.
async function tegnPlakat(b, skala, bakgrunn) {
  var klone = el.plakat.cloneNode(true);
  klone.id = "";
  klone.className = "eksport-klone";
  document.body.appendChild(klone);
  try {
    var canvas = await window.html2canvas(klone, {
      scale: skala, useCORS: true, backgroundColor: bakgrunn, logging: false,
      width: b.fmt.bredde, height: b.fmt.hoyde,
      windowWidth: b.fmt.bredde, windowHeight: b.fmt.hoyde
    });
    if (canvas.width !== Math.round(b.fmt.bredde * skala) || canvas.height !== Math.round(b.fmt.hoyde * skala)) {
      console.warn("Uventet størrelse på eksport:", canvas.width, canvas.height);
    }
    return canvas;
  } finally {
    if (klone.parentNode) klone.parentNode.removeChild(klone);
  }
}

// PNG til sosiale medier.
async function eksporterPlakat(b) {
  return tilBlob(await tegnPlakat(b, 1, null));
}

// PDF med én side til utskrift. Plakaten tegnes i 2484 × 3512 px, som er 300 punkter per tomme
// i A4 og 212 i A3, og legges som JPEG over hele siden (lagPdf() i pdf.js).
async function eksporterPdf(b) {
  var canvas = await tegnPlakat(b, UT_SKALA, "#ffffff");
  var jpeg = await tilBlob(canvas, "image/jpeg", 0.92);
  var bytes = new Uint8Array(await jpeg.arrayBuffer());
  return lagPdf(bytes, canvas.width, canvas.height, b.fmt.pdf, b.innhold.tittel);
}

/* ---------- Lagring i artifacten på claude.ai ----------
   Rammen rundt en artifact stopper nedlasting og delingsark som siden starter selv. Filene
   går i stedet gjennom claude.ai («downloads»), som spør brukeren før hver fil lagres.
   Evnen hentes én gang. Svaret kan drøye, så den hentes allerede ved oppstart. */
var artifactLagring = null;

// window.claude legges inn av claude.ai. Kommer den ikke innen tre sekunder, finnes den ikke
// i denne visningen.
async function ventPaaClaude() {
  for (var i = 0; i < 30; i++) {
    if (window.claude && typeof window.claude.use === "function") return window.claude;
    await vent(100);
  }
  return null;
}

function hentArtifactLagring() {
  if (!artifactLagring) {
    artifactLagring = ventPaaClaude()
      .then(function (claude) { return claude ? claude.use("downloads") : null; })
      .catch(function () { return null; });
  }
  // Uten svar innen åtte sekunder regnes lagring som utilgjengelig i denne visningen.
  return Promise.race([artifactLagring, vent(8000).then(function () { return null; })]);
}

export function forberedLagring() {
  if (iArtifact()) hentArtifactLagring();
}

// Lagrer én fil. Svarer «lagret», «avbrutt» (brukeren sa nei), «vent» (for mange
// spørsmål på kort tid) eller «feil».
async function lagreIArtifact(fil) {
  var lagring = await hentArtifactLagring();
  if (!lagring) return "feil";
  try {
    await lagring.save({ filename: fil.name, data: fil });
    return "lagret";
  } catch (e) {
    if (e && e.code === "declined") return "avbrutt";
    if (e && e.code === "rate_limited") return "vent";
    console.error(e);
    return "feil";
  }
}

// Lagrer filene etter hverandre. De som ikke ble lagret, blir liggende i state.delingsFiler,
// så neste trykk på knappen fortsetter der det stoppet uten å lage bildene på nytt.
async function lagreFilerIArtifact(filer) {
  var igjen = filer.slice(), utfall = "lagret";
  visFeil("");
  oppdater({ laster: true, delingsFiler: igjen }, { lagre: false, beholdFiler: true });
  while (igjen.length && utfall === "lagret") {
    utfall = await lagreIArtifact(igjen[0]);
    if (utfall === "vent") { await vent(2500); utfall = await lagreIArtifact(igjen[0]); }
    if (utfall === "lagret") igjen = igjen.slice(1);
  }
  // Er noe endret mens spørsmålet sto oppe, er filene utdaterte og slippes.
  var gjelder = Boolean(state.delingsFiler);
  oppdater({ laster: false, delingsFiler: igjen.length && gjelder ? igjen : null }, { lagre: false, beholdFiler: true });
  if (utfall === "feil") visFeil("Lagring virker ikke i denne visningen. Åpne Turposten på claude.ai i Chrome, Edge eller Safari, og prøv igjen.");
  if (utfall === "vent") visFeil("Claude trenger en liten pause mellom lagringene. Vent litt, og trykk på knappen igjen.");
}

// Delingsark virker bare med et nytt trykk fra brukeren, så på mobil lages bildene
// først og deles i neste trykk.
function kanDeleFiler(filer) {
  try { return mobilDeling() && navigator.canShare({ files: filer }); } catch (e) { return false; }
}

async function delFiler(filer) {
  if (iArtifact()) { await lagreFilerIArtifact(filer); return; }
  try {
    await navigator.share({ files: filer });
  } catch (e) {
    if (e && e.name === "AbortError") return;
    visFeil("Delingen virket ikke på denne enheten. Prøv å laste ned bildene på en datamaskin.");
  }
}

// Lager alle bildene i karusellen ett for ett i forhåndsvisningen. På datamaskin lastes de
// ned etter hverandre, på mobil med delingsark kan de deles eller lagres i ett trykk.
async function lastNedKarusell() {
  if (state.laster) return;
  if (state.delingsFiler) { delFiler(state.delingsFiler); return; }
  if (!window.html2canvas) { visFeil("Eksportbiblioteket ble ikke lastet. Last siden på nytt og prøv igjen."); return; }

  visFeil("");
  oppdater({ laster: true }, { lagre: false });
  var aktiv = state.karusellSide;
  var filer = [];
  try {
    await document.fonts.ready;
    var antall = beregn().sider.length;
    for (var i = 0; i < antall; i++) {
      state.karusellSide = i;
      var b = beregn();
      await ventPaaBilde(b.bilde);
      await ventPaaMaal(b.bilde);
      // Siden settes på nytt rett før tegningen, i tilfelle noe har rendret i mellomtiden.
      state.karusellSide = i;
      b = beregn();
      renderPlakat(b);
      var blob = await eksporterPlakat(b);
      filer.push(new File([blob], filnavn(b) + "-karusell-" + (i + 1) + ".png", { type: "image/png" }));
    }
  } catch (e) {
    console.error(e);
    filer = [];
    visFeil("Det gikk ikke å lage bildene: " + (e && e.message ? e.message : "ukjent feil") +
      ". Prøv en annen nettleser (Chrome, Edge eller Safari), eller se «Får du ikke lastet ned?» under.");
  } finally {
    state.karusellSide = aktiv;
  }

  if (filer.length && iArtifact()) { await lagreFilerIArtifact(filer); return; }
  if (filer.length && kanDeleFiler(filer)) {
    oppdater({ laster: false, delingsFiler: filer }, { lagre: false, beholdFiler: true });
    return;
  }
  oppdater({ laster: false }, { lagre: false });
  for (var j = 0; j < filer.length; j++) {
    lastNedBlob(filer[j], filer[j].name);
    await vent(400);
  }
}

// Ett bilde. På mobil med delingsark lages bildet først og deles i neste trykk, som i
// karusellen, så det kan lagres i Bilder. Ellers lastes det ned som fil med en gang.
export async function lastNed() {
  if (state.laster) return;
  if (state.delingsFiler && state.delingsFiler.length === 1) { delFiler(state.delingsFiler); return; }
  var b = beregn();
  if (b.forMange) return;
  if (!window.html2canvas) { visFeil("Eksportbiblioteket ble ikke lastet. Last siden på nytt og prøv igjen."); return; }

  visFeil("");
  oppdater({ laster: true }, { lagre: false });
  var klar = null, tilArtifact = null;

  try {
    await document.fonts.ready;
    // En side uten foto har ikke noe bilde å vente på.
    if (b.bilde) {
      await ventPaaBilde(b.bilde);
      // Bildet må være målt, ellers står bakgrunnen med «cover» i stedet for utsnittet.
      await ventPaaMaal(b.bilde);
    }
    b = beregn();
    renderPlakat(b);
    var pdf = Boolean(b.utskrift);
    var blob = pdf ? await eksporterPdf(b) : await eksporterPlakat(b);
    var navn = filnavn(b) + "-" + state.format + (b.karusell ? "-" + (b.aktiv + 1) : "") + (pdf ? ".pdf" : ".png");
    var fil = mobilDeling() || iArtifact() ? new File([blob], navn, { type: pdf ? "application/pdf" : "image/png" }) : null;
    if (fil && iArtifact()) tilArtifact = [fil];
    else if (fil && kanDeleFiler([fil])) klar = [fil];
    else lastNedBlob(blob, navn);
  } catch (e) {
    console.error(e);
    visFeil("Det gikk ikke å lage bildet: " + (e && e.message ? e.message : "ukjent feil") +
      ". Prøv en annen nettleser (Chrome, Edge eller Safari), eller se «Får du ikke lastet ned?» under.");
  } finally {
    // I artifacten tar lagreFilerIArtifact() over og avslutter «laster» selv.
    if (!tilArtifact) oppdater({ laster: false, delingsFiler: klar }, { lagre: false, beholdFiler: Boolean(klar) });
  }
  if (tilArtifact) await lagreFilerIArtifact(tilArtifact);
}

// Hovedknappen, både under bildet og i linjen nederst på mobil.
export function lagreEllerDel() {
  if (state.laster) return;
  if (state.delingsFiler) { delFiler(state.delingsFiler); return; }
  if (erKarusell()) lastNedKarusell(); else lastNed();
}
