/* Skjemaet: synlige felt, turlisten, hjelpetekster og knapper som følger
   tilstanden (renderSkjema()). */
import { hytteBilder } from "./bilder.js";
import { el, opplosningTekst, renderBunnlinjeStatus, settTekst, visAdvarsel } from "./forhandsvisning.js";
import { $, $$, aktivtNivaa, avsenderMeta, avsenderNavn, erKalender, iArtifact, listeNokkel, maksTurer, valgtFarge, valgtHytte } from "./hjelpere.js";
import { innholdFor } from "./innhold.js";
import { ARR_TYPER, FAKTA_MAKS, FARGER, MALVALG, NIVAA, PLASSERINGER, SESONG_TYPER, SIGNATURER, UT_MAKS_PUNKTER, UT_OPPSETT } from "./konstanter.js";
import { byggPosttekst, fotograferFor } from "./posttekst.js";
import { state } from "./tilstand.js";
import { merkeFarge, oppslagPunkter } from "./utskrift.js";
import { aktivTur, hytteLenke, hytteTurer } from "./valg.js";

function settVerdi(input, verdi) {
  // Ikke overskriv det brukeren skriver i. Glidere settes alltid: zoomglideren får fokus når
  // utsnittet åpnes, og «Midtstill» må kunne flytte den.
  if (document.activeElement === input && input.type !== "range") return;
  if (input.type === "checkbox") input.checked = Boolean(verdi);
  else if (input.value !== String(verdi)) input.value = verdi;
}

// Turen eller programpunktet som er åpent for redigering. De andre er én linje hver.
// -1 betyr at alle er lukket. Hører til skjemaet, ikke til innholdet, og lagres ikke.
var apenTur = -1;
export function settApenTur(i) { apenTur = i; }

function byggTurliste() {
  var mal = $("#tur-rad");
  var program = state.mal === "program";
  el.turliste.innerHTML = "";
  state[listeNokkel()].forEach(function (t, i) {
    var rad = mal.content.firstElementChild.cloneNode(true);
    rad.setAttribute("data-index", i);
    $(".tur__nummer", rad).textContent = (program ? "PUNKT " : "TUR ") + (i + 1);
    // Knappene får nummeret i navnet, så skjermlesere skiller «Fjern tur 2» fra «Fjern tur 3».
    var hva = (program ? "punkt " : "tur ") + (i + 1);
    [["opp", "Flytt " + hva + " opp"], ["ned", "Flytt " + hva + " ned"], ["fjern", "Fjern " + hva], ["lukk", "Ferdig med " + hva]].forEach(function (par) {
      $("[data-handling=" + par[0] + "]", rad).setAttribute("aria-label", par[1]);
    });
    $(".tur__tittel-etikett", rad).textContent = program ? "Aktivitet" : "Turmål";
    $(".tur__sted-etikett", rad).textContent = program ? "Sted" : "Startsted";
    $("[data-felt=sted]", rad).placeholder = program ? "F.eks. peisestua" : "";
    el.turliste.appendChild(rad);
  });
  el.turliste.setAttribute("data-liste", listeNokkel());
}

export function renderTurliste(byggNy) {
  var liste = state[listeNokkel()];
  var program = state.mal === "program";
  if (el.turliste.getAttribute("data-liste") !== listeNokkel() || apenTur >= liste.length) apenTur = -1;
  if (byggNy || el.turliste.children.length !== liste.length || el.turliste.getAttribute("data-liste") !== listeNokkel()) byggTurliste();
  $$(".tur", el.turliste).forEach(function (rad, i) {
    var t = liste[i];
    $$("[data-felt]", rad).forEach(function (input) { settVerdi(input, t[input.getAttribute("data-felt")]); });
    var apen = i === apenTur;
    rad.classList.toggle("tur--apen", apen);
    $(".turrad", rad).hidden = apen;
    $(".tur__skjema", rad).hidden = !apen;
    // Linjen viser det som står i bildet: dag, dato, turmål, klokkeslett og sted.
    var tom = !((t.tittel || "").trim() || (t.sted || "").trim() || (t.dato || "").trim());
    settTekst($(".turrad__dag", rad), t.dag || "");
    settTekst($(".turrad__tall", rad), (t.dato || "").trim());
    settTekst($(".turrad__tittel", rad), (t.tittel || "").trim() || (program ? "Nytt punkt" : "Ny tur"));
    settTekst($(".turrad__meta", rad), tom ? "Tom, vises ikke i bildet"
      : [t.tid ? "kl. " + t.tid : "", (t.sted || "").trim()].filter(Boolean).join(", "));
    $("[data-handling=opp]", rad).disabled = i === 0;
    $("[data-handling=ned]", rad).disabled = i === liste.length - 1;
  });
  $("#legg-til").disabled = liste.length >= maksTurer();
}

function synlig(e) {
  var mal = e.getAttribute("data-mal");
  var avs = e.getAttribute("data-avsender");
  var niv = e.getAttribute("data-nivaa");
  var fmt = e.getAttribute("data-format");
  var arr = e.getAttribute("data-arr-type");
  var mod = e.getAttribute("data-modus");
  if (mod && mod !== state.modus) return false;
  if (mal && mal.split(" ").indexOf(state.mal) < 0) return false;
  if (avs && avs !== state.avsender) return false;
  if (niv && niv.split(" ").indexOf(aktivtNivaa()) < 0) return false;
  if (fmt && fmt.split(" ").indexOf(state.format) < 0) return false;
  if (arr && arr.split(" ").indexOf(state.arrType) < 0) return false;
  return true;
}

// Mobiler med delingsark kan dele alle bildene i karusellen på én gang. I artifacten på
// claude.ai er delingsarket stengt, og filene lagres gjennom claude.ai (eksport.js).
export function mobilDeling() {
  if (iArtifact()) return false;
  return Boolean(navigator.canShare && window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
}

function variantTekst(b) {
  if (b.utskrift) {
    return b.innhold.merke ? "Variant: " + valgtFarge().beskrivelse + " farge på klistremerket." : "";
  }
  if (b.karusell) return "Forside: " + valgtFarge().beskrivelse + " merkelapp, " + PLASSERINGER[state.plassering] + ".";
  if (b.nivaa === "postkort") return "Signatur: " + SIGNATURER[state.signatur].navn + ". " + SIGNATURER[state.signatur].tekst;
  var f = valgtFarge().beskrivelse;
  // Plakat og listen i turkalender og program har merkelappen på fast plass.
  if (b.nivaa === "plakat" || erKalender(b.mal)) return "Variant: " + f + " merkelapp.";
  return "Variant: " + f + " merkelapp, " + PLASSERINGER[state.plassering] + ".";
}

// Prikken i hver fargeknapp får fargen merkelappen får (FARGER), så de to aldri blir ulike.
// I plakatene til utskrift er fargen klistremerkets, som er lysere enn merkelappens.
var prikkerFor = null;
export function fargeprikker() {
  prikkerFor = state.modus;
  $$('[data-gruppe="farge"] button').forEach(function (kn) {
    var nokkel = kn.getAttribute("data-verdi"), f = FARGER[nokkel], prikk = $(".fargeprikk", kn);
    if (f && prikk) prikk.style.background = state.modus === "utskrift" ? merkeFarge(nokkel) : f.bg;
  });
}

// Bildet miniatyrene i «Hvor mye tekst?» viste sist, så adressen bare settes når den er ny.
var miniFoto = "";

// Statusteksten i bunnlinjen på mobil når det ikke er noen advarsel. Settes i renderSkjema().
export var vanligStatus = "";

export function renderSkjema(b, byggTurlisteNy) {
  var enkelt = !erKalender(state.mal);

  $$("[data-gruppe]").forEach(function (gruppe) {
    var navn = gruppe.getAttribute("data-gruppe");
    $$("button", gruppe).forEach(function (kn) {
      var aktiv = kn.getAttribute("data-verdi") === state[navn];
      kn.classList.toggle("aktiv", aktiv);
      kn.setAttribute("aria-pressed", aktiv ? "true" : "false");
    });
  });

  // Formatvalget står over bildet, utenfor skjemaet, og Karusell vises bare for turkalender og program.
  // data-modus (sosiale medier eller utskrift) står også utenfor skjemaet, men aldri i plakaten.
  $$(".panel [data-mal], .panel [data-avsender], .panel [data-nivaa], .panel [data-format], .panel [data-arr-type], .formatvalg [data-mal], [data-modus]").forEach(function (e) { e.hidden = !synlig(e); });
  var utskrift = Boolean(b.utskrift);
  // Valg som ikke endrer bildet, vises ikke: postkortet med lys kant (C) har verken bånd eller Turbo.
  // Plakatene til utskrift har alltid stempel, og verken bånd eller Turbo.
  var postkort = aktivtNivaa() === "postkort";
  if ($("#detaljer-felt")) $("#detaljer-felt").hidden = utskrift || (postkort && state.signatur === "c");
  if ($("#mal-hjelp")) $("#mal-hjelp").textContent = MALVALG[state.mal].hjelp;
  if ($("#nivaa-hjelp") && enkelt && !utskrift) $("#nivaa-hjelp").textContent = NIVAA[aktivtNivaa()].tekst;
  if ($("#ut-oppsett-hjelp") && utskrift) $("#ut-oppsett-hjelp").textContent = UT_OPPSETT[b.oppsett].tekst;
  // Miniatyrene i nivåvalget og oppsettvalget viser bildet som er valgt, med samme utsnitt og farge.
  if (enkelt && b.bilde) {
    var adresse = 'url("' + String(b.bilde).replace(/"/g, "%22") + '")';
    $$("[data-mini-foto]").forEach(function (m) {
      if (adresse !== miniFoto) m.style.backgroundImage = adresse;
      m.style.backgroundPosition = b.u.x + "% " + b.u.y + "%";
    });
    miniFoto = adresse;
    var mf = valgtFarge();
    $('[data-gruppe="nivaa"]').style.setProperty("--mini-merke", mf.bg);
    var miniOppsett = $('[data-gruppe="utOppsett"]');
    if (miniOppsett) miniOppsett.style.setProperty("--mini-merke", merkeFarge());
  }
  if (prikkerFor !== state.modus) fargeprikker();
  // Plakatene til utskrift: fotografen til et eget bilde skrives inn, fordi navnet står på
  // plakaten. Et liggende bilde over hele arket viser bare en stripe av motivet, og da sier
  // skjemaet fra.
  if ($("#ut-fotograf-felt")) $("#ut-fotograf-felt").hidden = !utskrift || !state.egetBilde;
  if ($("#ut-liggende")) $("#ut-liggende").hidden = !b.liggende;
  // Kartnålen med hyttenavnet står i «Foto over hele arket» for hyttene. Et eksempelbilde som
  // ikke viser hytta utenfra, har ikke noe å peke på, og da er den skjult.
  if ($("#ut-pin-felt")) {
    var pin = utskrift ? b.pin : null;
    $("#ut-pin-felt").hidden = !pin;
    if (pin) {
      settVerdi($("#ut-pin"), state.utPin);
      $("#ut-pin").disabled = pin.skjult;
      settTekst($("#ut-pin-hjelp"), pin.skjult ? "Dette bildet viser ikke hytta utenfra, så kartnålen er skjult."
        : pin.vises ? "Dra kartnålen i bildet dit hytta står." : "");
      $("#ut-pin-hjelp").hidden = !pin.skjult && !pin.vises;
      $("#ut-pin-glidere").hidden = !pin.vises;
      if (pin.vises) {
        settVerdi($("#ut-pin-x"), Math.round(pin.x));
        settVerdi($("#ut-pin-y"), Math.round(pin.y));
      }
    }
  }
  if ($("#ut-punkter-utenfor")) {
    $("#ut-punkter-utenfor").hidden = state.mal !== "utOppslag" || oppslagPunkter().length <= UT_MAKS_PUNKTER;
  }
  if ($("#signatur-hjelp")) $("#signatur-hjelp").textContent = SIGNATURER[state.signatur].tekst;
  if ($("#arr-type-hjelp")) $("#arr-type-hjelp").textContent = ARR_TYPER[state.arrType].hjelp;
  if ($("#sesong-type-hjelp")) $("#sesong-type-hjelp").textContent = SESONG_TYPER[state.sesongType].hjelp + " Eksempelteksten byttes når du velger type, det du har skrevet selv blir stående.";
  var def = SESONG_TYPER[state.sesongType].fakta;
  if ($("#sesong-fakta1-etikett")) settTekst($("#sesong-fakta1-etikett"), def[0][0]);
  if ($("#sesong-fakta2-etikett")) settTekst($("#sesong-fakta2-etikett"), def[1][0]);

  // Hyttelisten og lenken til hytta
  if (el.hytteValg) settVerdi(el.hytteValg, state.hytte);
  var h = valgtHytte();
  var lenkeBoks = $("#hytte-lenke");
  if (lenkeBoks) {
    var lenke = h ? hytteLenke(h) : "";
    lenkeBoks.hidden = !lenke;
    if (lenke) $("#hytte-lenke-tekst").textContent = lenke;
  }
  if ($("#post-navn")) $("#post-navn").placeholder = "Tomt gir " + (avsenderNavn() || "hyttas navn");
  if ($("#post-meta")) $("#post-meta").placeholder = avsenderMeta() ? "Tomt gir " + avsenderMeta() : "F.eks. Østmarka";

  if ($("#liste-etikett")) settTekst($("#liste-etikett"), (state.mal === "program" ? "Programmet" : "Turene") + " (" + state[listeNokkel()].length + ")");
  $("#legg-til").textContent = state.mal === "program" ? "+ Legg til punkt" : "+ Legg til tur";
  el.bildenavn.textContent = state.bildenavn;
  // Med turforslag kommer fotoet fra turen. «Nytt turforslag» bytter tur og foto.
  var tur = aktivTur();
  el.nyttEksempel.hidden = state.egetBilde || Boolean(tur && tur.bilde);
  var turBoks = $("#tur-boks");
  if (turBoks) {
    var turer = hytteTurer();
    turBoks.hidden = !synlig(turBoks) || !turer.length;
    $("#nytt-turforslag").hidden = turer.length < 2;
    $("#tur-hjelp").textContent = tur
      ? "Tur " + (turer.indexOf(tur) + 1) + " av " + turer.length + " ved " + valgtHytte().kortnavn +
        ". Lenken til UT.no kommer med i teksten til innlegget. Endre gjerne teksten."
      : "";
  }
  el.nyttEksempel.textContent = hytteBilder() ? "Nytt bilde fra hytta" : "Nytt eksempelbilde";
  if (state.egetBilde) {
    el.kreditering.hidden = true;
  } else {
    el.kreditering.hidden = false;
    var fotografer = fotograferFor(b);
    el.kreditering.textContent = fotografer.length
      ? (fotografer.length > 1 ? "Bildene er tatt av " : "Bildet er tatt av ") + fotografer.join(" og ") +
        ". Husk å kreditere i teksten til innlegget: Foto: " + fotografer.join(" og ") + "."
      : "Husk å kreditere fotografen i teksten til innlegget når du bruker et eksempelbilde.";
  }

  $$("[data-utsnitt]").forEach(function (r) { settVerdi(r, b.u[r.getAttribute("data-utsnitt")]); });
  if (el.opplosning) {
    var myk = opplosningTekst(b);
    el.opplosning.hidden = !myk;
    settTekst(el.opplosning, myk);
  }
  $$(".tekstfelt[data-felt]").forEach(function (f) {
    var k = f.getAttribute("data-felt");
    if (state[k] !== undefined) settVerdi(f, state[k]);
  });
  if ($("#vis-merke")) settVerdi($("#vis-merke"), state.visMerke);
  if ($("#vis-band")) settVerdi($("#vis-band"), state.visBand);
  if ($("#lenke-felt")) $("#lenke-felt").hidden = !state.visBand;
  if ($("#vis-turbo")) settVerdi($("#vis-turbo"), state.visTurbo);
  // Stempelet og merkelappen står i Merkelapp og Plakat, og i turkalender og program, både i
  // listen og på karusellens forside (8. desember 2026).
  var nivaa = aktivtNivaa();
  var utenStempel = enkelt && nivaa !== "merkelapp" && nivaa !== "plakat";
  // I plakatene til utskrift er fargen klistremerkets. Uten klistremerke er det ingen farge å velge.
  var utFarge = utskrift && Boolean(b.innhold.merke);
  if ($("#farge-felt")) $("#farge-felt").hidden = utskrift ? !utFarge : utenStempel;
  if ($("#farge-sporsmal")) settTekst($("#farge-sporsmal"), utskrift ? "Farge på klistremerket" : "Farge på merkelappen");
  if ($("#vis-merke-felt")) $("#vis-merke-felt").hidden = utenStempel;
  // Stegene nummereres etter det som vises: Utseende er skjult når det ikke er noe å velge der.
  var stegNr = 0;
  $$(".steg").forEach(function (steg) {
    if (steg.id === "utseende-steg") {
      steg.hidden = !Array.prototype.some.call(steg.children, function (e) {
        return !e.hidden && !e.classList.contains("steg__tittel") && !e.classList.contains("panel__tips");
      });
    }
    if (steg.hidden) return;
    stegNr += 1;
    settTekst($(".steg__nr", steg), String(stegNr));
  });

  // Plakat viser opptil fire fakta med ikon. De som faller utenfor, nevnes ved navn, så ingen
  // lurer på hvor de ble av.
  if ($("#fakta-utenfor")) {
    var utenfor = enkelt && nivaa === "plakat"
      ? innholdFor(state.mal).faktaAlle.slice(FAKTA_MAKS.plakat).map(function (f) { return "«" + f.etikett + "»"; }) : [];
    var siste = utenfor.pop();
    settTekst($("#fakta-utenfor"), siste ? (utenfor.length ? utenfor.join(", ") + " og " : "") + siste +
      " får ikke plass i bildet, men står i teksten til innlegget. Bildet viser de fire første feltene som er fylt ut." : "");
    $("#fakta-utenfor").hidden = !siste;
  }

  renderTurliste(byggTurlisteNy);

  // Statuslinjen nederst på mobil. Advarsler går foran (visAdvarsel).
  var klare = state.delingsFiler ? state.delingsFiler.length : 0;
  vanligStatus = state.laster ? (klare ? "Lagrer …" : utskrift ? "Lager plakaten …" : b.karusell ? "Lager bildene …" : "Lager bildet …")
    : klare ? (utskrift ? "Plakaten er klar" : klare > 1 ? "Bildene er klare" : "Bildet er klart")
    : utskrift ? b.fmt.tekst
    : b.karusell ? "Karusell, " + b.sider.length + " bilder" : b.fmt.navn + ", " + b.fmt.bredde + " × " + b.fmt.hoyde;
  if (b.karusell) {
    visAdvarsel(b.forStor ? "En dag har flere punkter enn det er plass til på ett bilde. Kort ned teksten eller fjern et punkt." : "",
      "En dag får ikke plass");
  } else if (!enkelt) {
    // Listen har ingen maksgrense. Den måles i beregnTurkalender(), og forMange sier at den ikke får plass.
    var hvaStor = state.mal === "program" ? "Programmet" : "Turene";
    visAdvarsel(b.forMange ? hvaStor + " får ikke plass i ett bilde. Bytt til Karusell, kort ned teksten, eller del listen i to bilder." : "",
      hvaStor + " får ikke plass");
  } else {
    renderBunnlinjeStatus();
  }

  // Lagring. På mobil med delingsark lages bildet først, og neste trykk åpner delingsarket,
  // fordi telefonen krever et nytt trykk før delingsarket kan åpnes. På datamaskin lastes
  // bildet ned med en gang. I artifacten på claude.ai spør Claude før hver fil lagres, og
  // bilder som ikke ble lagret, ligger klare til neste trykk.
  el.lastNed.disabled = b.forMange || state.laster;
  var deling = mobilDeling(), artifact = iArtifact();
  var lagreOrd = artifact ? "Lagre" : "Lagre eller del";
  if (utskrift) {
    // Plakaten lagres som PDF med én side i A4 eller A3.
    el.lastNed.textContent = state.laster ? (klare ? "Lagrer plakaten …" : "Lager plakaten …")
      : klare ? lagreOrd : deling ? "Lag PDF" : "Last ned PDF";
    el.nedlastingHjelp.textContent = klare ? ""
      : "Plakaten lagres som PDF i " + b.fmt.tekst + ". Velg «Faktisk størrelse» eller 100 % når du skriver ut. De fleste skrivere lager en smal hvit kant rundt.";
  } else if (b.karusell) {
    var antall = b.sider.length;
    el.lastNed.textContent = state.laster ? (klare ? "Lagrer bildene …" : "Lager bildene …")
      : klare > 1 ? lagreOrd + " de " + klare + " bildene"
      : klare === 1 ? lagreOrd + " bildet"
      : deling ? "Lag de " + antall + " bildene" : "Last ned alle " + antall + " bildene";
    el.nedlastingHjelp.textContent = klare ? ""
      : "Karusellen blir " + antall + " bilder i 1080 × 1350 px. Legg dem i samme innlegg, i denne rekkefølgen." +
        (deling ? "" : artifact ? " Claude spør før hvert bilde lagres." : " Nettleseren kan spørre om lov til å laste ned flere filer.");
  } else {
    el.lastNed.textContent = state.laster ? (klare ? "Lagrer bildet …" : "Lager bildet …")
      : b.forMange ? "For mye til ett bilde"
      : klare ? lagreOrd : deling ? "Lagre eller del" : "Last ned bildet";
    el.nedlastingHjelp.textContent = klare ? "" : "Bildet lagres i " + b.fmt.tekst + " og er klart til å legges rett ut.";
  }
  el.klar.hidden = !klare;
  if (klare && utskrift && !artifact) {
    el.klar.innerHTML = "<strong>Plakaten er klar.</strong> Trykk på knappen en gang til, og velg «Arkiver i Filer» eller «Skriv ut».";
  } else if (klare && artifact) {
    el.klar.innerHTML = state.laster
      ? "<strong>" + (klare > 1 ? "Bildene er klare." : "Bildet er klart.") + "</strong> Svar ja når Claude spør om du vil lagre."
      : "<strong>" + (klare > 1 ? klare + " bilder er ikke lagret." : "Bildet er ikke lagret.") + "</strong> Trykk på knappen for å lagre.";
  } else if (klare) {
    el.klar.innerHTML = klare > 1
      ? "<strong>Bildene er klare.</strong> Trykk på knappen en gang til, og velg «Lagre bilder», eller del dem rett til Instagram."
      : "<strong>Bildet er klart.</strong> Trykk på knappen en gang til, og velg «Lagre bilde» for å legge det i Bilder.";
  }
  if (el.lastNedEtt) el.lastNedEtt.hidden = !b.karusell || state.laster;
  if (el.bunnlinjeLagre) {
    el.bunnlinjeLagre.disabled = el.lastNed.disabled;
    settTekst(el.bunnlinjeLagre, state.laster ? (klare ? "Lagrer …" : "Lager …") : klare ? lagreOrd : utskrift ? (deling ? "Lag PDF" : "Last ned PDF") : deling ? "Lagre eller del" : "Last ned");
  }
  // Leses opp for skjermlesere når varianten byttes (aria-live), derfor bare når teksten er ny.
  if ($("#variant-hjelp")) settTekst($("#variant-hjelp"), variantTekst(b));
  // I plakatene til utskrift bytter «Ny variant» bare fargen på klistremerket, så uten
  // klistremerke har knappen ingenting å bytte.
  if ($("#ny-variant")) $("#ny-variant").disabled = utskrift && !b.innhold.merke;
  // Plakatene til utskrift har ingen tekst til innlegget.
  if (el.posttekst && !utskrift) el.posttekst.value = byggPosttekst(b);

}
