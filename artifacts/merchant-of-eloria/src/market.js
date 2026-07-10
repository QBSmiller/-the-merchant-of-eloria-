// --- GLOBAL ECONOMY LOGIC STATE MACHINE ---
window.marketEngine = {
    // The flat, standard baseline value of goods across the globe
    baseValues: {
        "Ice Crystals": 15,
        "Elven Wine": 30,
        "Iron Scraps": 10,
        "Ancient Relics": 60
    },

    // Regional Supply/Demand Multipliers based on our world map lore rules
    regionalModifiers: {
        "The Citadel of Light": { "Ice Crystals": 1.0, "Elven Wine": 0.8, "Iron Scraps": 1.0, "Ancient Relics": 1.2 },
        "The Frozen Reach":     { "Ice Crystals": 0.2, "Elven Wine": 1.8, "Iron Scraps": 0.7, "Ancient Relics": 1.0 },
        "The Iron Horde Lands": { "Ice Crystals": 1.1, "Elven Wine": 1.6, "Iron Scraps": 0.3, "Ancient Relics": 0.9 },
        "The Sands of Aethel":  { "Ice Crystals": 2.5, "Elven Wine": 1.1, "Iron Scraps": 1.2, "Ancient Relics": 0.4 },
        "Sylvara":              { "Ice Crystals": 1.4, "Elven Wine": 0.5, "Iron Scraps": 1.3, "Ancient Relics": 1.5 }
    },

    // Per-city, per-item demand multiplier. 1.0 = normal (100%) value.
    // Values below 1.0 represent a flooded/depressed local market; above 1.0 represents a demand spike (e.g. a BOOM event).
    marketDemand: {
        "The Citadel of Light": { "Ice Crystals": 1.0, "Elven Wine": 1.0, "Iron Scraps": 1.0, "Ancient Relics": 1.0 },
        "The Frozen Reach":     { "Ice Crystals": 1.0, "Elven Wine": 1.0, "Iron Scraps": 1.0, "Ancient Relics": 1.0 },
        "The Iron Horde Lands": { "Ice Crystals": 1.0, "Elven Wine": 1.0, "Iron Scraps": 1.0, "Ancient Relics": 1.0 },
        "The Sands of Aethel":  { "Ice Crystals": 1.0, "Elven Wine": 1.0, "Iron Scraps": 1.0, "Ancient Relics": 1.0 },
        "Sylvara":              { "Ice Crystals": 1.0, "Elven Wine": 1.0, "Iron Scraps": 1.0, "Ancient Relics": 1.0 }
    },

    // Math function calculation loops running on every single jump transition
    generateRegionalMarket(location) {
        const localPrices = {};
        const modifiers = this.regionalModifiers[location] || {};
        const demand = this.marketDemand[location] || {};

        for (const item in this.baseValues) {
            const base = this.baseValues[item];
            const multiplier = modifiers[item] || 1.0;
            const demandFactor = demand[item] !== undefined ? demand[item] : 1.0;

            // Introduce slight global market instability fluctuations (-15% to +15%)
            const fluctuation = (Math.random() * 0.30) - 0.15;

            // Finalized buy calculation algorithm
            let buyPrice = Math.round(base * multiplier * demandFactor * (1 + fluctuation));
            buyPrice = Math.max(1, buyPrice); // Protect from 0 gold bug values

            // Sell points are locked down to 85% of buy rates to block static loophole exploitation
            let sellPrice = Math.round(buyPrice * 0.85);
            sellPrice = Math.max(1, sellPrice);

            localPrices[item] = { buy: buyPrice, sell: sellPrice };
        }
        return localPrices;
    }
};
