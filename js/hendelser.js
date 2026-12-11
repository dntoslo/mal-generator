/* Hendelser i skjemaet og forhåndsvisningen. */
import { brukEksempelbilder } from "./bilder.js";
import { lagreEllerDel, lastNed, visFeil } from "./eksport.js";
import { apneBildet, arkApent, bredSkjerm, el, lukkBildet, oppdaterMini, settUtsnittModus, sist, skalerForhandsvisning, utsnittApent } from "./forhandsvisning.js";
import { $, $$, finnHytte, iArtifact, listeNokkel, maksTurer, utsnittNokkel, valgtHytte } from "./hjelpere.js";
import { tomLagring } from "./lagring.js";
import { oppdater, oppdaterSnart, render } from "./render.js";
import { renderTurliste, settApenTur } from "./skjema.js";
import { nyTur, nyttUtsnitt, sesongPreset, standardSkjema, state } from "./tilstand.js";
import { pinPaaArket } from "./utskrift.js";
import { hytteLenke, nesteTur, nyVariant, velgAvsender, velgHytte, velgModus, velgSesongType } from "./valg.js";

// Frigjør objektadressen til et eget bilde som ikke lenger brukes.
function frigjor(adresse) {
  if (/^blob:/.test(adresse || "")) URL.revokeObjectURL(adresse);
}

function kopier(tekst, knapp, ferdigTekst, vanligTekst, reserve) {
  var ferdig = function () {
    knapp.textContent = ferdigTekst;
    setTimeout(function () { knapp.textContent = vanligTekst; }, 2000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(tekst).then(ferdig, function () { if (reserve) reserve.select(); });
  } else if (reserve) {
    reserve.select();
    try { document.execCommand("copy"); ferdig(); } catch (e) { /* brukeren kan kopiere manuelt */ }
  }
}

// Kartnålen i plakatene til utskrift dras rett i forhåndsvisningen, også på mobil. Bevegelsen
// regnes om til prosent av arket, og pinPaaArket() gjør det om til et punkt i bildet, så nålen
// følger utsnittet etterpå. Gliderne i skjemaet gjør det samme for tastatur og skjermleser.
// Plakaten tegnes på nytt mens nålen dras, så pekeren holdes av rammen og ikke av nålen.
function koblePin() {
  var dra = null;
  el.ramme.addEventListener("pointerdown", function (e) {
    if (utsnittApent() || state.laster || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (!e.target.closest || !e.target.closest(".u-pin") || !sist || !sist.pin || !sist.pin.vises) return;
    dra = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, x: sist.pin.x, y: sist.pin.y,
      // Forhåndsvisningen er skalert ned, så én piksel på skjermen er flere på arket.
      skala: el.ramme.getBoundingClientRect().width / el.plakat.offsetWidth
    };
    try { el.ramme.setPointerCapture(e.pointerId); } catch (feil) { /* ikke støttet */ }
    el.ramme.classList.add("drar-pin");
    e.preventDefault();
  });
  el.ramme.addEventListener("pointermove", function (e) {
    if (!dra || e.pointerId !== dra.id || !sist) return;
    var pos = pinPaaArket(sist,
      dra.x + (e.clientX - dra.x0) / dra.skala / sist.fmt.bredde * 100,
      dra.y + (e.clientY - dra.y0) / dra.skala / sist.fmt.hoyde * 100);
    if (pos) oppdaterSnart({ utPinPos: pos });
  });
  var slipp = function (e) {
    if (!dra || e.pointerId !== dra.id) return;
    dra = null;
    el.ramme.classList.remove("drar-pin");
  };
  el.ramme.addEventListener("pointerup", slipp);
  el.ramme.addEventListener("pointercancel", slipp);
  [["#ut-pin-x", "x"], ["#ut-pin-y", "y"]].forEach(function (par) {
    var glider = $(par[0]);
    if (glider) glider.addEventListener("input", function () {
      if (!sist || !sist.pin || !sist.pin.vises) return;
      var pos = pinPaaArket(sist, par[1] === "x" ? Number(glider.value) : sist.pin.x, par[1] === "y" ? Number(glider.value) : sist.pin.y);
      if (pos) oppdaterSnart({ utPinPos: pos });
    });
  });
}

// Dra i bildet mens «Juster utsnitt» er åpent. Bevegelsen regnes om til prosent av det som
// stikker utenfor fotoflaten, som i bakgrunn(), så bildet følger fingeren. Størrelsen og
// posisjonen leses fra fotoet slik det står nå. En akse uten noe utenfor flaten røres ikke,
// og følger fortsatt fokuspunktet hvis brukeren zoomer inn etterpå.
function kobleDra() {
  var dra = null;
  var klem = function (v) { return Math.round(Math.max(0, Math.min(100, v)) * 100) / 100; };
  el.ramme.addEventListener("pointerdown", function (e) {
    if (!utsnittApent() || state.laster || (e.pointerType === "mouse" && e.button !== 0)) return;
    var foto = $("[data-foto]", el.plakat);
    if (!foto) return;
    var cs = getComputedStyle(foto);
    var str = cs.backgroundSize.split(/\s+/).map(parseFloat), pos = cs.backgroundPosition.split(/\s+/).map(parseFloat);
    // Før bildet er målt, står størrelsen som «cover», og da er det ikke noe å regne med.
    if (!(str[0] > 0) || !(str[1] > 0)) return;
    var ox = str[0] - foto.offsetWidth, oy = str[1] - foto.offsetHeight;
    dra = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY,
      // Forhåndsvisningen er skalert ned, så én piksel på skjermen er flere i bildet.
      skala: el.ramme.getBoundingClientRect().width / el.plakat.offsetWidth,
      ox: ox, oy: oy,
      x: ox > 1 ? -(pos[0] || 0) / ox * 100 : null,
      y: oy > 1 ? -(pos[1] || 0) / oy * 100 : null
    };
    // Bevegelsen følges også utenfor bildet. Kan ikke pekeren holdes, følges den inne i bildet.
    try { el.ramme.setPointerCapture(e.pointerId); } catch (feil) { /* ikke støttet */ }
    el.ramme.classList.add("drar");
    el.draHint.hidden = true;
    e.preventDefault();
  });
  el.ramme.addEventListener("pointermove", function (e) {
    if (!dra || e.pointerId !== dra.id) return;
    var u = Object.assign({}, state.utsnitt);
    var denne = u[utsnittNokkel()] = Object.assign({}, u[utsnittNokkel()]);
    if (dra.x != null) denne.x = klem(dra.x - (e.clientX - dra.x0) / dra.skala / dra.ox * 100);
    if (dra.y != null) denne.y = klem(dra.y - (e.clientY - dra.y0) / dra.skala / dra.oy * 100);
    oppdaterSnart({ utsnitt: u });
  });
  var slipp = function (e) {
    if (!dra || e.pointerId !== dra.id) return;
    dra = null;
    el.ramme.classList.remove("drar");
  };
  el.ramme.addEventListener("pointerup", slipp);
  el.ramme.addEventListener("pointercancel", slipp);
}

export function kobleHendelser() {
  // Knappegrupper. Avsender og sesongtype har sideeffekter, resten settes rett.
  $$("[data-gruppe]").forEach(function (gruppe) {
    gruppe.addEventListener("click", function (e) {
      var kn = e.target.closest("button[data-verdi]");
      if (!kn) return;
      var navn = gruppe.getAttribute("data-gruppe");
      var verdi = kn.getAttribute("data-verdi");
      if (navn === "modus") return velgModus(verdi);
      if (navn === "avsender") return velgAvsender(verdi);
      if (navn === "sesongType") return velgSesongType(verdi);
      var patch = {}; patch[navn] = verdi;
      oppdater(patch, { turliste: navn === "mal" });
    });
  });

  // Tekstfelter, nedtrekk og tekstområder utenfor turlisten
  $$(".tekstfelt[data-felt]").forEach(function (felt) {
    var handler = function (e) {
      var patch = {}; patch[felt.getAttribute("data-felt")] = felt.value;
      if (e.type === "input") oppdaterSnart(patch); else oppdater(patch);
    };
    felt.addEventListener("input", handler);
    if (felt.tagName === "SELECT") felt.addEventListener("change", handler);
  });

  if (el.hytteValg) el.hytteValg.addEventListener("change", function () { velgHytte(el.hytteValg.value); });
  if ($("#kopier-hyttelenke")) $("#kopier-hyttelenke").addEventListener("click", function (e) {
    var h = valgtHytte();
    if (h) kopier(hytteLenke(h), e.target, "Kopiert", "Kopier lenken", null);
  });

  // Avkryssinger, med feltet i tilstanden de styrer. Sjekkes for null, så en hurtigbufret
  // index.html uten elementene ikke stopper resten av oppstarten.
  [["#vis-merke", "visMerke"], ["#vis-band", "visBand"], ["#vis-turbo", "visTurbo"], ["#ut-pin", "utPin"]]
    .forEach(function (par) {
      var boks = $(par[0]);
      if (boks) boks.addEventListener("change", function () { var patch = {}; patch[par[1]] = boks.checked; oppdater(patch); });
    });

  // Utsnitt. «Juster utsnitt» står under bildet og i steg 4, og i steg 4 åpner den bildet først
  // på mobil. Gliderne står i raden som da vises under bildet.
  el.justerUtsnitt.addEventListener("click", function () { settUtsnittModus(true); });
  el.justerUtsnittSkjema.addEventListener("click", function () {
    apneBildet(el.justerUtsnittSkjema);
    settUtsnittModus(true);
  });
  $("#utsnitt-ferdig").addEventListener("click", function () { settUtsnittModus(false); });
  kobleDra();
  koblePin();
  $$("[data-utsnitt]").forEach(function (r) {
    r.addEventListener("input", function () {
      var u = Object.assign({}, state.utsnitt), n = utsnittNokkel();
      u[n] = Object.assign({}, u[n]);
      u[n][r.getAttribute("data-utsnitt")] = Number(r.value);
      oppdaterSnart({ utsnitt: u });
    });
  });
  // Midtstill går tilbake til standardutsnittet: motivet (fokuspunktet) i midten og 100 %.
  // Et eget bilde har ikke noe fokuspunkt og blir midtstilt.
  $("#midtstill").addEventListener("click", function () {
    var u = Object.assign({}, state.utsnitt);
    u[utsnittNokkel()] = nyttUtsnitt()[utsnittNokkel()];
    oppdater({ utsnitt: u });
  });

  if ($("#nytt-turforslag")) $("#nytt-turforslag").addEventListener("click", nesteTur);

  el.nyttEksempel.addEventListener("click", function () {
    $("#bilde-fil").value = "";
    var forrige = state.egetBilde ? state.bilde : "";
    oppdater(brukEksempelbilder(!state.egetBilde));
    frigjor(forrige);
  });

  // Eget bilde. En objektadresse (blob:) i stedet for data-URL, så ikke flere MB med tekst
  // følger med i hver render. Bildet prøves først, så filer nettleseren ikke kan vise
  // (f.eks. HEIC i Chrome) gir en melding i stedet for en tom plakat.
  $("#bilde-fil").addEventListener("change", function (e) {
    var fil = e.target.files && e.target.files[0];
    if (!fil) return;
    if (!/^image\//.test(fil.type)) { visFeil("Filen er ikke et bilde. Velg en JPG- eller PNG-fil."); return; }
    var url = URL.createObjectURL(fil);
    var proeve = new Image();
    proeve.onload = function () {
      visFeil("");
      var forrige = state.egetBilde ? state.bilde : "";
      oppdater({ bilde: url, egetBilde: true, bildenavn: fil.name, utsnitt: nyttUtsnitt() });
      frigjor(forrige);
    };
    proeve.onerror = function () {
      URL.revokeObjectURL(url);
      e.target.value = "";
      visFeil("Nettleseren kan ikke vise dette bildet. Velg en JPG- eller PNG-fil. Bilder fra iPhone (HEIC) kan du eksportere som JPG først.");
    };
    proeve.src = url;
  });

  // Turliste og program: skriving og valg
  function turHendelse(e) {
    var input = e.target.closest("[data-felt]");
    var rad = e.target.closest(".tur");
    if (!input || !rad) return;
    var i = Number(rad.getAttribute("data-index"));
    var felt = input.getAttribute("data-felt");
    var nokkel = listeNokkel();
    var liste = state[nokkel].slice();
    liste[i] = Object.assign({}, liste[i]);
    liste[i][felt] = input.type === "checkbox" ? input.checked : input.value;
    var patch = {}; patch[nokkel] = liste;
    if (e.type === "input") oppdaterSnart(patch); else oppdater(patch);
  }
  el.turliste.addEventListener("input", turHendelse);
  el.turliste.addEventListener("change", turHendelse);

  // Turliste og program: åpne, lukke, flytte og fjerne
  el.turliste.addEventListener("click", function (e) {
    var kn = e.target.closest("button[data-handling]");
    var rad = e.target.closest(".tur");
    if (!kn || !rad) return;
    var i = Number(rad.getAttribute("data-index"));
    var handling = kn.getAttribute("data-handling");
    // Åpne og lukke endrer bare skjemaet, ikke bildet. Ved åpning får nummeret fokus,
    // ikke et tekstfelt, så tastaturet på mobil ikke spretter opp før brukeren vil skrive.
    if (handling === "apne" || handling === "lukk") {
      settApenTur(handling === "apne" ? i : -1);
      renderTurliste();
      var denne = el.turliste.children[i];
      if (denne) $(handling === "apne" ? ".tur__nummer" : ".turrad", denne).focus();
      return;
    }
    var nokkel = listeNokkel();
    var liste = state[nokkel].slice();
    var j = i;
    if (handling === "fjern") {
      liste.splice(i, 1);
      j = Math.min(i, liste.length - 1);
      settApenTur(-1);
    } else {
      j = handling === "opp" ? i - 1 : i + 1;
      if (j < 0 || j >= liste.length) return;
      var t = liste[i]; liste[i] = liste[j]; liste[j] = t;
      settApenTur(j);
    }
    var patch = {}; patch[nokkel] = liste;
    oppdater(patch, { turliste: true });
    // Listen er bygd på nytt. Fokus følger raden, eller går til linjen der raden sto
    // etter «Fjern», så tastaturbrukere ikke havner øverst på siden.
    var nyRad = el.turliste.children[j];
    var neste = null;
    if (nyRad && handling === "fjern") neste = $(".turrad", nyRad);
    else if (nyRad) {
      neste = $("[data-handling=" + handling + "]", nyRad);
      if (neste && neste.disabled) neste = $("[data-handling=" + (handling === "opp" ? "ned" : "opp") + "]", nyRad);
    }
    (neste && !neste.disabled ? neste : $("#legg-til")).focus();
  });

  $("#legg-til").addEventListener("click", function () {
    var nokkel = listeNokkel();
    if (state[nokkel].length >= maksTurer()) return;
    var patch = {}; patch[nokkel] = state[nokkel].concat([nyTur()]);
    // Den nye turen åpnes, og turmålet får fokus.
    settApenTur(state[nokkel].length);
    oppdater(patch, { turliste: true });
    var siste = el.turliste.lastElementChild;
    if (siste) { var felt = $("[data-felt=tittel]", siste); if (felt) felt.focus(); }
  });

  // Variant og posttekst
  if ($("#ny-variant")) $("#ny-variant").addEventListener("click", nyVariant);
  if ($("#annen-posttekst")) $("#annen-posttekst").addEventListener("click", function () {
    oppdater({ postVariant: state.postVariant + 1 }, { lagre: false });
  });
  if ($("#kopier-posttekst")) $("#kopier-posttekst").addEventListener("click", function (e) {
    kopier(el.posttekst.value, e.target, "Kopiert", "Kopier", el.posttekst);
  });

  // Karusell: bla i forhåndsvisningen. Ferdige bilder til deling beholdes.
  // Mens bildene lages, styrer eksporten hvilken side som vises.
  if (el.karusellForrige) el.karusellForrige.addEventListener("click", function () {
    if (state.laster || !sist || !sist.karusell) return;
    oppdater({ karusellSide: Math.max(0, sist.aktiv - 1) }, { lagre: false, beholdFiler: true });
  });
  if (el.karusellNeste) el.karusellNeste.addEventListener("click", function () {
    if (state.laster || !sist || !sist.karusell) return;
    oppdater({ karusellSide: Math.min(sist.sider.length - 1, sist.aktiv + 1) }, { lagre: false, beholdFiler: true });
  });

  // Nedlasting og tømming
  el.lastNed.addEventListener("click", lagreEllerDel);
  if (el.lastNedEtt) el.lastNedEtt.addEventListener("click", lastNed);

  // Linjen nederst på mobil. Begge knappene åpner bildet over hele skjermen, så det alltid
  // er sett før det lagres. «Lagre eller del» starter i tillegg lagringen.
  if (el.seBildet) el.seBildet.addEventListener("click", function () { apneBildet(el.seBildet); });
  if (el.bunnlinjeLagre) el.bunnlinjeLagre.addEventListener("click", function () {
    apneBildet(el.bunnlinjeLagre);
    lagreEllerDel();
  });
  if (el.lukkBildet) el.lukkBildet.addEventListener("click", lukkBildet);
  // Escape lukker først utsnittet, så bildet over hele skjermen.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (utsnittApent()) settUtsnittModus(false);
    else if (arkApent()) lukkBildet();
  });

  // I artifacten på claude.ai vises ikke confirm(). Der bekreftes tømmingen med et nytt
  // trykk på samme knapp innen fem sekunder.
  var tomKnapp = $("#tom-skjema"), tomTekst = tomKnapp.textContent, tomVenter = null;
  tomKnapp.addEventListener("click", function () {
    if (iArtifact()) {
      if (!tomVenter) {
        tomKnapp.textContent = "Trykk en gang til for å tømme skjemaet";
        tomVenter = setTimeout(function () { tomVenter = null; tomKnapp.textContent = tomTekst; }, 5000);
        return;
      }
      clearTimeout(tomVenter); tomVenter = null; tomKnapp.textContent = tomTekst;
    } else if (!window.confirm("Vil du tømme skjemaet? Alle tekster nullstilles til eksempelinnholdet.")) return;
    tomLagring();
    frigjor(state.egetBilde ? state.bilde : "");
    // Formatet går tilbake til modusens standard: render() retter det for plakater til utskrift.
    var behold = { modus: state.modus, mal: state.mal, avsender: state.avsender, hytte: state.hytte };
    Object.assign(state, standardSkjema(), behold);
    var h = valgtHytte();
    Object.assign(state, sesongPreset(state.sesongType, h), brukEksempelbilder());
    $("#bilde-fil").value = "";
    visFeil("");
    render({ turliste: true, lagre: false });
  });

  // Hyttelenken i artifacten (#leirvassbu) kan byttes mens siden er åpen.
  window.addEventListener("hashchange", function () {
    var h = finnHytte(window.location.hash.replace(/^#/, "").toLowerCase());
    if (!h || (state.avsender === "hytte" && state.hytte === h.id)) return;
    if (state.avsender !== "hytte") velgAvsender("hytte");
    velgHytte(h.id);
  });

  // Blir vinduet bredt nok til to kolonner, lukkes forhåndsvisningen over hele skjermen.
  window.addEventListener("resize", function () {
    if (bredSkjerm()) lukkBildet();
    skalerForhandsvisning();
    if (sist) oppdaterMini(sist);
  });
}
