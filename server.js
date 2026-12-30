const express = require('express');
const cors = require('cors');

// WICHTIG: Neue Start-Logik für yahoo-finance2 (Version 3)
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();

const app = express();
app.use(cors());

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Automatischer EUR/USD Wechselkurs im Hintergrund
let eurUsdRate = 1.08;
async function updateFX() {
    try {
        const quote = await yahooFinance.quote('EURUSD=X');
        if (quote && quote.regularMarketPrice) eurUsdRate = quote.regularMarketPrice;
        console.log(`[System] EUR/USD Kurs aktualisiert: ${eurUsdRate.toFixed(4)}`);
    } catch (e) {
        console.error('[System] FX-Update fehlgeschlagen:', e.message);
    }
}
updateFX();
setInterval(updateFX, 15 * 60 * 1000); // Alle 15 Minuten

// Such-Endpunkt
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    console.log(`\n[Suche] Anfrage empfangen: "${query}"`);
    try {
        const results = await yahooFinance.search(query);
        const quotes = results.quotes
            .filter(q => q.isYahooFinance === true && (q.typeDisp === 'Equity' || q.typeDisp === 'ETF' || q.typeDisp === 'Fund'))
            .map(q => ({
                symbol: q.symbol,
                name: q.shortname || q.longname || q.symbol,
                exchange: q.exchDisp || 'Börse'
            }));
        console.log(`[Suche] ${quotes.length} Treffer für "${query}" gefunden.`);
        res.json(quotes);
    } catch (error) {
        console.error(`[Suche] Fehler:`, error.message);
        res.status(500).json({ error: 'Suchfehler' });
    }
});

// Preis-Endpunkt
app.get('/api/quote', async (req, res) => {
    const symbol = req.query.symbol;
    console.log(`\n[Preisabfrage] Hole Live-Daten für: "${symbol}"`);
    try {
        const quote = await yahooFinance.quote(symbol);
        const price = quote.regularMarketPrice;
        const currency = quote.currency || 'USD';
        const change24h = quote.regularMarketChangePercent ?? 0;

        let priceEur = price;
        if (currency === 'USD') {
            priceEur = price / eurUsdRate;
        } else if (currency === 'GBp' || currency === 'GBX') {
            priceEur = (price / 100) * 1.17; 
        } else if (currency === 'GBP') {
            priceEur = price * 1.17;
        }

        console.log(`[Preisabfrage] Umgerechnet in EUR: ${priceEur.toFixed(2)} € (${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%)`);
        res.json({ price: priceEur, change24h: change24h });
    } catch (error) {
        console.error(`[Preisabfrage] Fehler bei ${symbol}:`, error.message);
        res.status(500).json({ error: 'Preis nicht gefunden' });
    }
});
const METAL_SYMBOLS = {
    gold: 'GC=F',
    silver: 'SI=F',
    platinum: 'PL=F',
    palladium: 'PA=F'
};
const OZ_TO_GRAM = 31.1034768;

app.get('/api/metal', async (req, res) => {
    const metal = (req.query.metal || '').toLowerCase();
    const unit = (req.query.unit || 'g').toLowerCase();
    const symbol = METAL_SYMBOLS[metal];

    if (!symbol) {
        return res.status(400).json({ error: 'Unbekanntes Edelmetall' });
    }

    console.log(`\n[Edelmetall] Hole Live-Kurs für: "${metal}" (${symbol})`);
    try {
        const quote = await yahooFinance.quote(symbol);
        const priceUsdPerOz = quote.regularMarketPrice;
        const change24h = quote.regularMarketChangePercent ?? 0;
        
        if (!priceUsdPerOz || priceUsdPerOz <= 0) {
            throw new Error('Kein gültiger Marktpreis empfangen');
        }

        const priceEurPerOz = priceUsdPerOz / eurUsdRate;
        const finalPrice = unit === 'oz' ? priceEurPerOz : (priceEurPerOz / OZ_TO_GRAM);

        console.log(`[Edelmetall] ${metal.toUpperCase()}: ${finalPrice.toFixed(2)} € / ${unit} (${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%)`);
        res.json({ price: finalPrice, change24h: change24h });
    } catch (error) {
        console.error(`[Edelmetall] Fehler bei ${metal}:`, error.message);
        res.status(500).json({ error: 'Edelmetallpreis nicht abrufbar' });
    }
});
app.listen(3000, () => {
    console.log(`\n=========================================`);
    console.log(`✅ AssetBase Backend läuft auf Port 3000`);
    console.log(`=========================================\n`);
    console.log(`!!! HIER SIEHST DU AB SOFORT DEN BACKLOG !!!\n`);
});