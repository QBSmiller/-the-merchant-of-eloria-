// --- STATE SYSTEM HOOK FOR PLAYER CARGO ---
window.playerInventory = {
    gold: 100,
    day: 1,
    location: "The Citadel of Light",
    
    // Starting items pool counts
    cargo: {
        "Ice Crystals": 0,
        "Elven Wine": 0,
        "Iron Scraps": 0,
        "Ancient Relics": 0
    },
    
    // Progression limitation caps (Prepped for future upgrades chunk)
    maxCargoSpace: 15,

    // Helper math calculation to read total weight footprint
    getCurrentCargoCount() {
        return Object.values(this.cargo).reduce((total, current) => total + current, 0);
    }
};
