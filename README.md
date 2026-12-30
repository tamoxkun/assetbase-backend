# AssetBase — Net Worth & Multi-Asset Tracker

AssetBase ist ein lokales Web-Dashboard zur übersichtlichen Verwaltung und Analyse deines Gesamtvermögens über verschiedene Anlageklassen hinweg. Alle Portfolio-Daten werden "sicher" lokal im Browser (`localStorage`) gespeichert.

## Features

* **Multi-Asset Tracking:** Unterstützt Aktien/ETFs, Kryptowährungen, Edelmetalle (Gold, Silber, Platin, Palladium in `g` oder `oz`), Pokémon-Sammelkarten sowie Cash/Tagesgeld.
* **Live-Kurse & Backend:**
  * **Aktien, ETFs & Edelmetalle:** Live-Abfrage inkl. automatischer EUR-Umrechnung über das eigene Node.js-Backend (`yahoo-finance2`).
  * **Kryptowährungen:** Live-Kurse & 24h-Veränderung über CoinGecko.
  * **Pokémon-Karten:** Bewertungen (Cardmarket Average Sell Price) über die Pokémon TCG API.
* **Broker-PDF-Import:** Liest Depotauszüge als PDF lokal im Browser aus und erkennt Positionen anhand von ISIN/WKN zur Prüfung vor dem Import.
* **Analytics & Insights:**
  * Vermögensentwicklung (Marktwert vs. investiertes Kapital)
  * Asset-Allokation als Doughnut-Chart.
  * Interaktive Portfolio-Heatmap (`Daily` & `Max`).


## Tech Stack

* **Frontend:** HTML5, Tailwind CSS, Chart.js, Font Awesome, DOMPurify, PDF.js (`Assetbase.html`)
* **Backend:** Node.js, Express, `cors`, `yahoo-finance2` (`server.js`)

## Installation & Start

### Voraussetzungen
* [Node.js](https://nodejs.org/) (v18 oder neuer empfohlen)

### 1. Repository klonen & Abhängigkeiten installieren
```bash
git clone [https://github.com/tamoxkun/assetbase-backend.git](https://github.com/tamoxkun/assetbase-backend.git)
cd assetbase-backend
npm init -y
npm install express cors yahoo-finance2
