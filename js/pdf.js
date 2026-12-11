/* PDF med én side: plakaten som JPEG over hele arket (11. desember 2026). Skrevet for Turposten,
   uten bibliotek, så den følger med til artifacten. Plakatene er laget for egen skriver, uten
   utfall og skjæremerker. */

function ascii(tekst) {
  var ut = new Uint8Array(tekst.length);
  for (var i = 0; i < tekst.length; i++) ut[i] = tekst.charCodeAt(i) & 255;
  return ut;
}

// Tittelen i dokumentinformasjonen som UTF-16 i heksadesimal, så æ, ø og å blir riktige.
function heksTekst(tekst) {
  var ut = "FEFF";
  for (var i = 0; i < tekst.length; i++) ut += ("000" + tekst.charCodeAt(i).toString(16)).slice(-4).toUpperCase();
  return "<" + ut + ">";
}

// jpeg: bildet som Uint8Array, bredde og hoyde: bildets størrelse i px, side: sidens
// størrelse i punkter ([595.28, 841.89] for A4). Bildet fyller hele siden.
export function lagPdf(jpeg, bredde, hoyde, side, tittel) {
  var deler = [], lengde = 0, start = [];
  var skriv = function (x) {
    var bytes = typeof x === "string" ? ascii(x) : x;
    deler.push(bytes);
    lengde += bytes.length;
  };
  var objekt = function (nr, innhold, strom) {
    start[nr] = lengde;
    skriv(nr + " 0 obj\n" + innhold + "\n");
    if (strom) { skriv("stream\n"); skriv(strom); skriv("\nendstream\n"); }
    skriv("endobj\n");
  };
  var b = side[0].toFixed(2), h = side[1].toFixed(2);
  var tegn = ascii("q " + b + " 0 0 " + h + " 0 0 cm /Im0 Do Q");

  skriv("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  objekt(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objekt(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objekt(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + b + " " + h + "] " +
    "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  objekt(4, "<< /Type /XObject /Subtype /Image /Width " + bredde + " /Height " + hoyde +
    " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.length + " >>", jpeg);
  objekt(5, "<< /Length " + tegn.length + " >>", tegn);
  objekt(6, "<< /Title " + heksTekst(tittel || "Plakat") + " /Producer (Turposten) >>");

  var xref = lengde;
  skriv("xref\n0 7\n0000000000 65535 f \n");
  for (var i = 1; i <= 6; i++) skriv(("0000000000" + start[i]).slice(-10) + " 00000 n \n");
  skriv("trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
  return new Blob(deler, { type: "application/pdf" });
}
