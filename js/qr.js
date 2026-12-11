/* QR-kode til plakatene til utskrift (11. desember 2026). Skrevet for Turposten, uten bibliotek,
   så den følger med til artifacten. Byte-modus, feilretting M og versjon 1 til 6, som rekker
   til adresser på opptil 106 tegn. lagQr() gir rutene, qrBilde() en PNG som data-URL. */

// Per versjon: datakodeord per blokk, antall blokker og feilrettingskodeord per blokk (nivå M).
var VERSJONER = [null, [16, 1, 10], [28, 1, 16], [44, 1, 26], [32, 2, 18], [43, 2, 24], [27, 4, 16]];

// Regning i GF(256) med polynomet x^8 + x^4 + x^3 + x^2 + 1, som QR-standarden bruker.
var EKSP = [], LOGG = [];
(function () {
  var x = 1;
  for (var i = 0; i < 255; i++) { EKSP[i] = x; LOGG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (var j = 255; j < 512; j++) EKSP[j] = EKSP[j - 255];
})();
function gang(a, b) { return a && b ? EKSP[LOGG[a] + LOGG[b]] : 0; }

// Feilrettingskodeordene (Reed-Solomon) for én blokk med data.
function feilretting(data, antall) {
  var gen = [1];
  for (var i = 0; i < antall; i++) {
    var neste = new Array(gen.length + 1).fill(0);
    for (var j = 0; j < gen.length; j++) {
      neste[j] ^= gen[j];
      neste[j + 1] ^= gang(gen[j], EKSP[i]);
    }
    gen = neste;
  }
  var rest = new Array(antall).fill(0);
  data.forEach(function (b) {
    var faktor = b ^ rest.shift();
    rest.push(0);
    for (var k = 0; k < antall; k++) rest[k] ^= gang(gen[k + 1], faktor);
  });
  return rest;
}

function utf8(tekst) {
  return Array.prototype.slice.call(new TextEncoder().encode(String(tekst)));
}

// Datakodeordene: modus (byte), lengde, teksten, avslutning og fyll til versjonen er full.
function kodeord(bytes, versjon) {
  var v = VERSJONER[versjon], total = v[0] * v[1];
  var biter = [];
  var skriv = function (verdi, antall) { for (var i = antall - 1; i >= 0; i--) biter.push((verdi >> i) & 1); };
  skriv(4, 4);
  skriv(bytes.length, 8);
  bytes.forEach(function (b) { skriv(b, 8); });
  skriv(0, Math.min(4, total * 8 - biter.length));
  while (biter.length % 8) biter.push(0);
  var ut = [];
  for (var i = 0; i < biter.length; i += 8) ut.push(parseInt(biter.slice(i, i + 8).join(""), 2));
  for (var fyll = 0; ut.length < total; fyll++) ut.push(fyll % 2 ? 0x11 : 0xec);
  return ut;
}

// Data og feilretting flettet blokk for blokk, slik de legges ut i koden.
function flett(data, versjon) {
  var v = VERSJONER[versjon], blokker = [], retting = [];
  for (var b = 0; b < v[1]; b++) {
    var del = data.slice(b * v[0], (b + 1) * v[0]);
    blokker.push(del);
    retting.push(feilretting(del, v[2]));
  }
  var ut = [];
  for (var i = 0; i < v[0]; i++) blokker.forEach(function (bl) { ut.push(bl[i]); });
  for (var j = 0; j < v[2]; j++) retting.forEach(function (r) { ut.push(r[j]); });
  return ut;
}

var MASKER = [
  function (x, y) { return (x + y) % 2 === 0; },
  function (x, y) { return y % 2 === 0; },
  function (x, y) { return x % 3 === 0; },
  function (x, y) { return (x + y) % 3 === 0; },
  function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
  function (x, y) { return x * y % 2 + x * y % 3 === 0; },
  function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
  function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
];

// Formatinformasjonen: feilrettingsnivå M (00) og masken, med BCH-kode og fast maske.
function formatBiter(maske) {
  var data = maske, rest = data;
  for (var i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  return ((data << 10) | rest) ^ 0x5412;
}

// Straffepoeng etter standardens fire regler. Masken med færrest poeng er lettest å lese.
function straff(ruter) {
  var n = ruter.length, poeng = 0, morke = 0, x, y;
  var linje = function (hent) {
    var lengde = 1, sum = 0, bits = "";
    for (var i = 0; i < n; i++) {
      bits += hent(i) ? "1" : "0";
      if (i && hent(i) === hent(i - 1)) lengde++;
      else { if (lengde >= 5) sum += lengde - 2; lengde = 1; }
    }
    if (lengde >= 5) sum += lengde - 2;
    // Mønsteret som ligner hjørnemerkene, med fire lyse ruter på en av sidene.
    var sok = /(?=(00001011101|10111010000))/g, treff;
    while ((treff = sok.exec(bits))) { sum += 40; sok.lastIndex = treff.index + 1; }
    return sum;
  };
  for (y = 0; y < n; y++) {
    poeng += linje(function (i) { return ruter[y][i]; });
    poeng += linje(function (i) { return ruter[i][y]; });
  }
  for (y = 0; y < n; y++) {
    for (x = 0; x < n; x++) {
      if (ruter[y][x]) morke++;
      if (x < n - 1 && y < n - 1 && ruter[y][x] === ruter[y][x + 1] && ruter[y][x] === ruter[y + 1][x] && ruter[y][x] === ruter[y + 1][x + 1]) poeng += 3;
    }
  }
  return poeng + Math.floor(Math.abs(morke * 20 - n * n * 10) / (n * n)) * 10;
}

// Rutene i koden som rader med true (mørk) og false (lys), uten den lyse kanten rundt.
// Svarer null hvis teksten er for lang.
export function lagQr(tekst) {
  var bytes = utf8(tekst), versjon = 0;
  for (var v = 1; v < VERSJONER.length && !versjon; v++) {
    if (bytes.length <= VERSJONER[v][0] * VERSJONER[v][1] - 2) versjon = v;
  }
  if (!versjon) return null;
  var n = 17 + 4 * versjon;
  var ruter = [], fast = [];
  for (var r = 0; r < n; r++) { ruter.push(new Array(n).fill(false)); fast.push(new Array(n).fill(false)); }
  var sett = function (x, y, mork) {
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    ruter[y][x] = Boolean(mork); fast[y][x] = true;
  };

  // Hjørnemerkene med lys kant rundt.
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (m) {
    for (var dy = -4; dy <= 4; dy++) {
      for (var dx = -4; dx <= 4; dx++) {
        var avstand = Math.max(Math.abs(dx), Math.abs(dy));
        sett(m[0] + dx, m[1] + dy, avstand !== 2 && avstand !== 4);
      }
    }
  });
  // Justeringsmerket nede til høyre (fra versjon 2).
  if (versjon > 1) {
    var c = 4 * versjon + 10;
    for (var ay = -2; ay <= 2; ay++) {
      for (var ax = -2; ax <= 2; ax++) sett(c + ax, c + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    }
  }
  // Taktlinjene mellom hjørnemerkene.
  for (var t = 8; t < n - 8; t++) { sett(t, 6, t % 2 === 0); sett(6, t, t % 2 === 0); }

  // Plassene til formatinformasjonen holdes av, og fylles når masken er valgt.
  var skrivFormat = function (maske) {
    var f = formatBiter(maske), bit = function (i) { return (f >> i) & 1; }, i;
    for (i = 0; i <= 5; i++) sett(8, i, bit(i));
    sett(8, 7, bit(6)); sett(8, 8, bit(7)); sett(7, 8, bit(8));
    for (i = 9; i < 15; i++) sett(14 - i, 8, bit(i));
    for (i = 0; i < 8; i++) sett(n - 1 - i, 8, bit(i));
    for (i = 8; i < 15; i++) sett(8, n - 15 + i, bit(i));
    sett(8, n - 8, true);
  };
  skrivFormat(0);

  // Dataene legges i sikksakk fra nedre høyre hjørne, to kolonner om gangen.
  var data = flett(kodeord(bytes, versjon), versjon), nr = 0;
  for (var hoyre = n - 1; hoyre >= 1; hoyre -= 2) {
    if (hoyre === 6) hoyre = 5;
    for (var steg = 0; steg < n; steg++) {
      for (var k = 0; k < 2; k++) {
        var x = hoyre - k;
        var opp = ((hoyre + 1) & 2) === 0;
        var y = opp ? n - 1 - steg : steg;
        if (fast[y][x]) continue;
        ruter[y][x] = nr < data.length * 8 && ((data[nr >> 3] >> (7 - (nr & 7))) & 1) === 1;
        nr++;
      }
    }
  }

  // Alle åtte maskene prøves, og den med færrest straffepoeng brukes.
  var beste = null;
  MASKER.forEach(function (maske, m) {
    var kopi = ruter.map(function (rad, y) {
      return rad.map(function (mork, x) { return fast[y][x] ? mork : mork !== maske(x, y); });
    });
    var behold = ruter;
    ruter = kopi; skrivFormat(m); ruter = behold;
    var p = straff(kopi);
    if (!beste || p < beste.poeng) beste = { poeng: p, ruter: kopi };
  });
  return beste.ruter;
}

// PNG av koden som data-URL, uten lys kant. Flaten den står på, må selv gi minst fire ruter
// lys kant. Hver rute er 16 punkter, så koden er skarp også i utskrift.
var bilder = {};
export function qrBilde(tekst) {
  if (bilder[tekst] !== undefined) return bilder[tekst];
  var ruter = lagQr(tekst), adresse = "";
  if (ruter) {
    var rute = 16, n = ruter.length;
    var lerret = document.createElement("canvas");
    lerret.width = lerret.height = n * rute;
    var ctx = lerret.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, lerret.width, lerret.height);
    ctx.fillStyle = "#0F0F0F";
    ruter.forEach(function (rad, y) {
      rad.forEach(function (mork, x) { if (mork) ctx.fillRect(x * rute, y * rute, rute, rute); });
    });
    adresse = lerret.toDataURL("image/png");
  }
  bilder[tekst] = adresse;
  return adresse;
}
