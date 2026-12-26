# Bennett Mende · Portfolio

Die statische Website läuft ohne Build-Schritt. Für die lokale Vorschau mit automatischem Neuladen im Projektordner `node dev-server.cjs` starten und [die Startseite](http://127.0.0.1:4173/) öffnen.

## Deutsch und Englisch pflegen

Das Menü unten links schaltet auf derselben URL zwischen den Sprachen um. Beim ersten Besuch und ohne JavaScript erscheint Englisch. Nach einer Auswahl merkt sich der Browser die Sprache unter `bennett-mende-language`. Die Wahl gilt auch für die Datenschutzerklärung.

Layout, Bilder, Links, Firmennamen und Berufsbezeichnungen werden von beiden Sprachfassungen gemeinsam genutzt. Für übersetzbare Texte stehen beide Fassungen direkt am jeweiligen Element.

```html
<h2 data-de="Kenntnisse">Skills</h2>
<p data-de="Ich studiere an der TU Berlin.">I study at TU Berlin.</p>
```

- Für neue oder geänderte Aussagen beide Texte im selben Arbeitsschritt bearbeiten. Es gibt keine automatische Übersetzung. Ohne `data-de` bleibt der Inhalt in beiden Sprachen gleich.
- `data-de` gehört nur auf Elemente mit reinem Text. Bei Links, Icons und verschachtelten Listen einzelne Textteile mit `<span data-de="…">…</span>` umschließen. Für Attribute gibt es `data-de-aria-label`, `data-de-placeholder`, `data-de-content` und `data-de-href`.
- Monate werden aus `<time datetime="2026-06">Jun 2026</time>` und Zeitspannen aus `<span data-months="4">4 months</span>` für beide Sprachen formatiert. Die sichtbaren englischen Angaben im HTML dienen als Ersatz ohne JavaScript. Bei einer Änderung diese ebenfalls aktualisieren. Laufende Tätigkeiten haben eine manuell gepflegte Dauer.
- Noten und Dezimalzahlen mit `data-decimal` verwenden die englische Schreibweise als Ausgangswert. Ein Punkt wird in der deutschen Fassung zum Komma.

## Projektordner und Suche

In `projects.html` steht unter `id="project-grid"` je Ordner ein Link mit der Klasse `folder-card`. Für eine weitere Kategorie den gesamten Link kopieren und Freigabe-URL, Illustration, beide Titel und Suchbegriffe in `data-keywords` ersetzen. Die Illustrationen stehen in `assets/project-art.svg`.

Für jedes Projekt im passenden `<ul class="folder-projects">` einen Eintrag ergänzen, etwa `<li data-de="Projektname" data-keywords="Stichwort">Project name</li>`. Bei identischen Namen genügt `<li>Projektname</li>`. Die Suche berücksichtigt beide Sprachen, die Kategorie und die Stichwörter. Die Karte öffnet den gemeinsamen Ordner. Es gibt keine automatische Synchronisierung mit Proton Drive.

Die statischen Seiten enthalten die Links und die eingetragenen Namen im Quelltext. Für vertrauliche Dateien den Passwortschutz in Proton Drive aktiviert lassen und keine vertraulichen Titel eintragen.

## Terminbuchung

Der Link unter dem Kurzprofil springt zu `#contact`. Erst ein Klick auf die Buchungskarte lädt die Zeeg-Terminseite im Dialog. Beim Schließen wird das eingebettete Fenster entfernt. Bei einem Wechsel des Buchungslinks beide Links in `index.html` anpassen. Gesprächsdauer, Formularfelder, Sprache und Videodienst werden bei Zeeg gepflegt. Bei Änderungen auch die Beschriftung der Karte und `datenschutz.html#zeeg` abgleichen.

## Seiten und Funktionen

- `index.html` enthält den Lebenslauf mit den aufklappbaren Aufgaben.
- `projects.html` enthält die Projektübersicht und das Mailiy-Formular. Empfänger und zugelassene Domains werden bei Mailiy verwaltet. Der Passwortdialog im Browser bietet keinen serverseitigen Zugriffsschutz für vertrauliche Dateien.
- `career-flow.html` ist direkt erreichbar und im Menü ausgeblendet. Die Daten für dieses separate Diagramm stehen in `careerStops()` in `script.js`. Sie sind unabhängig vom Lebenslauf zu pflegen.
- `datenschutz.html` enthält beide Fassungen der Datenschutzerklärung. Jeder Link im Kapitelmenü verweist auf die ID des passenden Abschnitts. `datenschutz.js` markiert das aktuelle Kapitel beim Scrollen.
- `language.js` steuert die Sprachauswahl und Zahlenformate. Dynamische Beschriftungen und Formularmeldungen stehen in `script.js`, jeweils mit Englisch vor Deutsch.
- `styles.css`, `projects.css`, `datenschutz.css`, `theme.css` und `theme.js` steuern Gestaltung, Animationen und Tag-/Nachtmodus.
- `assets/` enthält die lokalen Schriftarten, Fotos, Flaggen und Illustrationen.

Das ursprüngliche LinkedIn-Profil vom 6. September 2026 ist in `PRODUCT.md` dokumentiert.
