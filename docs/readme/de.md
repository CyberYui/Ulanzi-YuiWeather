<div align="center">

<img src="../../resources/readme/de/cover.png" width="100%" alt="Yui Weather — Wetter auf jeder Ulanzi-Deck-Taste, v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-D99A3D?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![Version](https://img.shields.io/badge/version-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![Plattform](https://img.shields.io/badge/Plattform-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-installation)
[![Sprachen](https://img.shields.io/badge/Oberfläche-8%20Sprachen-E3B063?style=flat-square)](#-acht-sprachen)

**Deutsch** · [English](en.md) · [简体中文（Hauptdokumentation）](../../README.md) · [繁體中文](zh-HK.md) · [Español](es.md) · [Português](pt.md) · [日本語](ja.md) · [한국어](ko.md)

</div>

> **Yui Weather** bringt Live-Wetter direkt auf die Tasten deines Ulanzi Deck: Symbol, Temperatur, Wetterlage und Stadt auf einen Blick. Wähle eine Taste und das Einstellungsfeld zeigt gefühlte Temperatur, Luftfeuchtigkeit, Wind, Niederschlag, Ort, Quelle und Aktualisierungszeit. Die Daten kommen von **Open-Meteo** — kostenlos und ohne API-Schlüssel. Eine integrierte Offline-Tabelle deckt 352 Städte ab; alle acht Oberflächensprachen von Studio sind lokalisiert.

## 📸 Tastenansichten

<img src="../../resources/readme/de/showcase.png" width="100%" alt="Yui Weather v0.4.0 — deutsche Präsentation mit sechs Wettertasten und eigenem Cache pro Taste" />

| Klar · Berlin | Teils wolkig · Paris | Gefrierender Niesel · Hamburg | Leichter Schnee · Toronto |
|---|---|---|---|
| ![](../../resources/screenshots/de/sunny.png) | ![](../../resources/screenshots/de/partly.png) | ![](../../resources/screenshots/de/rain.png) | ![](../../resources/screenshots/de/snow.png) |

| Gewitter · New York (nachts) | Bedeckt · London | Teils wolkig · Hamburg (OFFLINE) | KEINE DATEN |
|---|---|---|---|
| ![](../../resources/screenshots/de/storm.png) | ![](../../resources/screenshots/de/cloudy.png) | ![](../../resources/screenshots/de/offline.png) | ![](../../resources/screenshots/de/nodata.png) |

Jede Taste ist eine dunkle Wetterkarte mit 256×256 Pixeln. Der Hintergrund folgt der Wetterlage und wird nachts abgedunkelt, damit weiße Schrift lesbar bleibt. Kurze Texte bleiben einzeilig; lange Meldungen wie „Gefrierender Niesel“ werden bei gut lesbarer Schriftgröße sauber auf zwei Zeilen verteilt.

## ✨ Funktionen

- **Zweizeilige Taste mit adaptiver Typografie** — Symbol, Temperatur (°C oder °F), Wetterlage und Stadt. Zu lange Texte werden an Wortgrenzen umbrochen, statt unleserlich zu schrumpfen.
- **Vollständige Wetterdetails** — aktuelle Lage, Temperatur, gefühlte Temperatur, Höchst- und Tiefstwert, Luftfeuchtigkeit, Wind, Niederschlag, Ort, Quelle und Aktualisierungszeit.
- **Offline-Index mit 352 Städten** — 269 Städte in China und 83 internationale Städte. Suche nach chinesischem Namen, Pinyin, Initialen oder englischem Alias funktioniert auch offline.
- **Eigenständige Einstellungen pro Taste** — Stadt, Intervall, Einheit, Anzeige der Stadt und Hintergrundmodus werden für jede Taste getrennt gespeichert. Eine Änderung beeinflusst keine andere Taste.
- **Dauerhafter Cache pro Taste** — jeder erfolgreiche Abruf speichert den Snapshot dieser Taste sprachunabhängig in <code>cache.json</code> (v2). Nach Neustart, Sprachwechsel oder Aufwachen zeichnet die Taste zuerst ihren eigenen Snapshot.
- **Schonende Abrufe mit automatischer Erholung** — Tasten derselben Stadt teilen sich eine laufende Anfrage. Fehler werden mit wachsendem Abstand wiederholt; bei HTTP 429 gilt <code>Retry-After</code> (standardmäßig fünf Minuten Pause). Danach aktualisiert sich die Taste von selbst.
- **Acht Oberflächensprachen** — 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語 und 한국어. Tasten, Wettertexte, Einstellungen und Zeitformate folgen Studio.
- **Wetterabhängige Hintergründe** — Motive für klar, teils wolkig, bedeckt, Regen, Schnee, Gewitter und Nebel. Wählbar sind <code>auto</code>, <code>plain</code> oder <code>off</code>.
- **Kein API-Schlüssel, keine Nutzungsberichte** — Open-Meteo ist kostenlos und schlüsselfrei; das Plugin sendet keine Nutzungsdaten.

## 🌍 Acht Sprachen

| Studio-Sprache | README | Oberfläche, Wettertexte, Zeit | Städtename auf der Taste |
|---|---|---|---|
| 简体中文 | [中文主文档](../../README.md) | 简体中文 | chinesischer Name |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | chinesischer Name |
| English | [English](en.md) | English | English |
| Deutsch | diese Seite | Deutsch | englischer internationaler Name |
| Español | [Español](es.md) | Español | englischer internationaler Name |
| Português (europäisch) | [Português](pt.md) | Português | englischer internationaler Name |
| 日本語 | [日本語](ja.md) | 日本語 | englischer internationaler Name |
| 한국어 | [한국어](ko.md) | 한국어 | englischer internationaler Name |

Jede Sprache besitzt ein eigenes Cover, eine eigene Präsentationsgrafik, acht Tastenvorschauen und eine eigene README. Die Abzeichen oben verlinken einander und führen zurück zur chinesischen Hauptdokumentation.

Die Städtenamen folgen einer klaren Regel: Chinesische Oberflächen zeigen chinesische Namen, die übrigen sechs Sprachen den englischen internationalen Alias aus der Offline-Tabelle. Oberflächentexte, Wetterbeschreibungen, Zeitformate und Studio-Metadaten sind in allen acht Sprachen lokalisiert. Die Beispiele sind reine Anzeigevorschauen, keine Live-Messwerte.

## 🚀 Installation

### Ulanzi Community Store

Sobald diese Version hochgeladen und freigegeben ist, findest du **Yui Weather** in Ulanzi Deck Studio. Store-Texte und Bildmaterial stehen in [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md).

### Manuell über ein GitHub-Release

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows (Git Bash)
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

Alternativ entpackst du die ZIP-Datei in den Plugin-Ordner deines Systems und beendest danach Ulanzi Deck Studio vollständig, bevor du es erneut öffnest:

| System | Plugin-Ordner |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> Benötigt **Windows 10+ / macOS 10.11+** und **Ulanzi Deck Studio ≥ 3.4.16**. Beende Studio vor dem Austauschen der Dateien. Das Release-Paket enthält nur Laufzeitdateien und überschreibt vorhandene <code>settings.json</code> und <code>cache.json</code> nicht; bewahre diese bei manueller Aktualisierung auf.

## ⚙️ Einstellungen

| Einstellung | Werte | Standard | Hinweis |
|---|---|---|---|
| Stadt | Suche nach chinesischem Namen, Pinyin, Initialen oder englischem Alias | Beijing (neue Tasten erben ihn) | Ohne Treffer kann man einen eigenen Ort eingeben. Gespeichert wird der kanonische Name; die Anzeige folgt der Oberflächensprache. |
| Aktualisierungsintervall | 5 / 10 / 15 / 30 / 60 Minuten | 15 Minuten | Jede Taste hat ihren eigenen Timer. Kürzere Intervalle erzeugen mehr Abrufe. |
| Einheit | °C / °F | °C | Automatische Umrechnung, ganze Grad. |
| Stadt anzeigen | Ein / Aus | Ein | Bei Aus zeigt die zweite Zeile nur das Wetter; langer Text wird weiterhin umbrochen. |
| Tastenhintergrund | Automatisch / Einfarbig / Aus | Automatisch | Automatisch wählt die dunkle Illustration passend zum Wetter. |

Änderungen wirken sofort und werden in <code>settings.json</code> gespeichert. Ein Neustart von Studio ist nicht nötig.

### Trennung von Einstellungen und Cache

- <code>settings.json</code> speichert jede Taste unter <code>uuid___key___actionid</code>. Die frühere gemeinsame Konfiguration bleibt als <code>legacy</code>-Rückfall erhalten; beim Upgrade geht nichts verloren. Geschrieben wird nur bei einer tatsächlichen Wertänderung.
- <code>cache.json</code> v2 hat die Form <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>. Der Snapshot ist sprachneutral und enthält Zahlen, WMO-Code, Zeitzone, Tag-/Nachtkennzeichen und Beobachtungszeit. Erst beim Zeichnen werden Text, Städtename und Uhrzeit lokalisiert.
- Beim Hinzufügen, Neustart, erneuten Auswählen, Sprachwechsel, Wiederverbinden oder Aufwachen zeichnet jede Taste sofort ihren eigenen Snapshot. Ob ein Abruf nötig ist, entscheidet ihr eigenes Intervall. Verspätete Antworten für eine inzwischen gewechselte Stadt werden verworfen und gelangen nicht in den neuen Cache.
- Schlägt ein Abruf fehl, greift nur der eigene Snapshot; der Detailbereich kennzeichnet dies als Offline. Die Wiederholung läuft automatisch mit Backoff, Erfolg entfernt die Markierung und speichert den neuen Snapshot. Eine neue Taste ohne Snapshot zeigt Laden bzw. keine Daten und borgt sich nie das Wetter einer anderen Stadt.
- Ein globaler Snapshot der alten Version wird nur Tasten mit passender Stadt angeboten. Beim Entfernen einer Taste werden Timer, Backoff, Speicherzustand und Cache aufgeräumt.

## 🛠️ Entwicklung

~~~bash
npm install
npm run build          # Index und Hintergründe erzeugen, dann dist/app.js bündeln
npm test               # vollständige automatische Prüfung
npm run install:studio # in Ulanzi Deck Studio installieren, Benutzerdaten bleiben erhalten
npm run screenshots    # 8 Sprachen × 8 Szenen = 64 lokalisierte SVG-Vorschauen
npm run package        # Laufzeitdateien als ZIP in dist/ bündeln
~~~

Die Tests umfassen **1.064 Prüfpunkte**: Smoke 113, Konfiguration 40, Cache 44, Sprachprüfung 679, Bundle-Prüfung 19 und Protokoll 169. Die Protokolltests nutzen einen simulierten Studio-WebSocket-Server und einen simulierten Open-Meteo-Endpunkt: Sprachwechsel in allen acht Sprachen, Cache pro Taste, Wechsel der Stadt während eines Abrufs, Ausfall, Backoff, 429, Aufwachen, Wiederverbindung, Prozessneustart und clear.

Texte pflegst du in den acht Tabellen von <code>src/i18n.mjs</code> und den acht <code>S_*</code>-Wörterbüchern in <code>inspector.js</code>. Die Studio-Metadaten heißen <code>en.json</code>, <code>zh_CN.json</code>, <code>zh_HK.json</code>, <code>de_DE.json</code>, <code>es_ES.json</code>, <code>pt_PT.json</code>, <code>ja_JP.json</code> und <code>ko_KR.json</code>. Verzeichnisbaum, technische Referenz und Protokolltabelle stehen in der [chinesischen Hauptdokumentation](../../README.md#-二次开发).

## ❓ Häufige Fragen

<details>
<summary><b>Nach einem Sprachwechsel sind manche Tasten oder das Detailfeld leer</b></summary>

Studio startet zur Sprachumschaltung neu. In manchen Versionen konkurriert dieser automatische Neustart mit der Aufräumphase des alten Prozesses: Neu gestartete Plugin-Worker — Wetter, Währung und weitere — können gemeinsam beendet werden. Ein beendeter Prozess kann sich nicht selbst wiederbeleben. Beende Studio vollständig (Tray prüfen, kein <code>UlanziDeck</code>-Prozess mehr im Task-Manager) und öffne es dann von Hand. Solange unser Worker läuft, zeichnet die neue Fassung alle Tasten sofort aus dem jeweiligen Snapshot, ohne Klick. Das Problem wurde Ulanzi für die Treiberseite gemeldet.

</details>

<details>
<summary><b>Eine Taste zeigt „Keine Daten“ oder lädt dauerhaft</b></summary>

Eine neue Taste besitzt noch keinen Snapshot und braucht einen erfolgreichen Abruf von Open-Meteo. Prüfe, ob Studio den Plugin-Worker gestartet hat und ob Open-Meteo erreichbar ist. Der Platzhalter ist beabsichtigt; es wird nie eine fremde Stadt eingeblendet.

</details>

<details>
<summary><b>Im Detailbereich steht ein Offline-Cache</b></summary>

Der letzte Abruf ist fehlgeschlagen oder wartet nach HTTP 429 auf den nächsten Versuch. Die Taste zeigt ihren eigenen älteren Snapshot und der Abruf wird automatisch wiederholt. Andere Tasten behalten ihren eigenen Zustand.

</details>

<details>
<summary><b>Warum zwei Zeilen und warum englische Städtenamen außerhalb des Chinesischen?</b></summary>

Die Taste misst nur 256×256 Pixel. Passt ein Text nicht lesbar in eine Zeile, wird er bei ausreichend großer Schrift an Wortgrenzen auf zwei Zeilen verteilt. Die Offline-Tabelle enthält chinesische Namen, Pinyin und einen englischen internationalen Alias. Chinesische Oberflächen nutzen Chinesisch, die übrigen sechs Sprachen einheitlich den englischen Namen. Oberflächentexte, Wetterbeschreibungen, Zeitformate und Studio-Metadaten sind in allen acht Sprachen vorhanden.

</details>

## 📄 Lizenz

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
