#!/usr/bin/env python3
"""Lager artifact.html, forsiden til Turposten som artifact på claude.ai.

Artifacten bruker de samme filene som nettsiden (css/, js/ og assets/). Bare forsiden er
annerledes: kort tittel, søketekst til claude.ai, og verken versjonsnummer (?v=) eller
importkart, fordi claude.ai gir hver publisering sin egen versjon. html2canvas hentes fra
cdnjs, så js/vendor publiseres ikke.

Kjør fra rotmappen:  python3 verktoy/lag-artifact.py

Skriptet skriver artifact.html (publiseres som index.html) og lister filene som hører til
artifacten med sha256 og størrelse, så de kan sammenlignes med det som ligger publisert.
"""
import base64
import hashlib
import pathlib
import re

ROT = pathlib.Path(__file__).resolve().parent.parent

# Samme utgave som js/vendor/html2canvas.min.js (1.4.1).
HTML2CANVAS = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"

SOKETEKST = (
    "Turposten er et verktøy som lager ferdige bilder til Facebook og Instagram i DNTs profil, "
    "for turlag og betjente hytter i DNT Oslo og Omegn. Du velger avsender og mal, fyller inn "
    "tekst, velger foto og utsnitt, og lagrer bildet som innlegg, historie eller karusell. "
    "Siden har et skjema til venstre og en forhåndsvisning av bildet til høyre, i beige, hvitt "
    "og DNT-rødt. Også kalt malgenerator, plakatgenerator og Turplakaten."
)


def bytt(tekst, monster, ny, flagg=0):
    """Bytter ett treff, og stopper hvis index.html ikke lenger ser ut som ventet."""
    ny_tekst, antall = re.subn(monster, ny, tekst, flags=flagg)
    if antall != 1:
        raise SystemExit("Fant %d treff på «%s» i index.html, ventet ett. Oppdater skriptet." % (antall, monster))
    return ny_tekst


def lag_forside():
    html = (ROT / "index.html").read_text(encoding="utf-8")
    # Merket leses av iArtifact() i js/hjelpere.js.
    html = bytt(html, r'<html lang="nb">', '<html lang="nb" data-artifact>')
    html = bytt(html, r"<title>.*?</title>",
                '<title>Turposten</title>\n<meta name="claude:search" content="%s">' % SOKETEKST)
    # Delingsbildet og adressene i og:-taggene gjelder nettsiden på GitHub Pages.
    html = bytt(html, r"<!-- Forhåndsvisning når lenken deles.*?<meta name=\"twitter:card\"[^>]*>\n", "", re.S)
    html = bytt(html, r"<!-- Versjonsnummeret \(\?v=\).*?-->\n", "", re.S)
    html = bytt(html, r"<!-- Modulene importerer.*?-->\n<script type=\"importmap\">.*?</script>\n", "", re.S)
    html = re.sub(r"\?v=[0-9A-Za-z-]+", "", html)
    # html2canvas hentes fra cdnjs i artifacten, så biblioteket ikke publiseres på nytt derfra.
    # integrity gjør at nettleseren bare tar imot nøyaktig samme fil som ligger i js/vendor.
    lokal = (ROT / "js" / "vendor" / "html2canvas.min.js").read_bytes()
    sjekksum = base64.b64encode(hashlib.sha384(lokal).digest()).decode("ascii")
    html = bytt(html, r'<script src="js/vendor/html2canvas\.min\.js" defer></script>',
                '<script src="%s" integrity="sha384-%s" crossorigin="anonymous" defer></script>'
                % (HTML2CANVAS, sjekksum))
    (ROT / "artifact.html").write_text(html, encoding="utf-8")


def filer():
    """Publisert sti og lokal fil for alt som hører til artifacten."""
    ut = [("index.html", ROT / "artifact.html")]
    for mappe in ("css", "js", "assets"):
        for fil in sorted((ROT / mappe).rglob("*")):
            if not fil.is_file() or fil.name.startswith(".") or "vendor" in fil.parts:
                continue
            ut.append((fil.relative_to(ROT).as_posix(), fil))
    return ut


if __name__ == "__main__":
    lag_forside()
    totalt = 0
    for sti, fil in filer():
        data = fil.read_bytes()
        totalt += len(data)
        print("%s  %9d  %s" % (hashlib.sha256(data).hexdigest(), len(data), sti))
    print("%d filer, %.1f MB" % (len(filer()), totalt / 1e6))
