// --- STATE SYSTEM HOOK FOR PLAYER CARGO ---
window.playerInventory = {
    gold: 100,
    day: 1,
    location: "The Citadel of Light",
    
    cargo: {
        "Ice Crystals": 0,
        "Elven Wine": 0,
        "Iron Scraps": 0,
        "Ancient Relics": 0
    },
    
    maxCargoSpace: 15,

    // Progression Tier Tracker levels configuration dictionary
    upgrades: {
        caravan: 0,
        guards: 0,
        boots: 0
    },

    getCurrentCargoCount() {
        return Object.values(this.cargo).reduce((total, current) => total + current, 0);
    }
};
