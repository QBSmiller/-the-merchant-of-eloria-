// --- PROGRESSION & AUTO-SAVE ENGINE ---
window.upgradeEngine = {
    // Dynamic upgrade metadata layout parameters
    definitions: {
        caravan: { name: "Cargo Caravan Upgrade", baseCost: 150, multiplier: 2, maxLevel: 5, desc: "Expands your carriage framework to hold +5 more max items per level." },
        guards:  { name: "Mercenary Guards", baseCost: 200, multiplier: 2.2, maxLevel: 4, desc: "Permanently increases your chance to successfully flee bandit amubushes by 15% per level." },
        boots:   { name: "Enchanted Boots", baseCost: 120, multiplier: 1.8, maxLevel: 3, desc: "Speeds up loading transition times and gives a 25% chance per level to travel without wasting a Day." }
    },

    modalList: null,

    init() {
        this.modalList = document.getElementById("upgrades-list");
        
        // Wire up the hard reset safety catch button if it exists in the DOM
        const resetBtn = document.getElementById("btn-reset-game");
        if (resetBtn) {
            resetBtn.addEventListener("click", () => this.purgeSaveData());
        }
    },

    // Math loop to calculate progressive gold costs per level tier
    getUpgradeCost(type, currentLevel) {
        const def = this.definitions[type];
        return Math.round(def.baseCost * Math.pow(def.multiplier, currentLevel));
    },

    // Draw the upgrade buttons and items dynamically
    renderUpgradesList() {
        this.modalList.innerHTML = "";
        const playerUpgrades = window.playerInventory.upgrades;

        for (const key in this.definitions) {
            const def = this.definitions[key];
            const currentLevel = playerUpgrades[key] || 0;
            const isMaxed = currentLevel >= def.maxLevel;
            const cost = this.getUpgradeCost(key, currentLevel);
            
            // Dynamic State Gate: Check for gold threshold constraints
            const hasEnoughGold = window.playerInventory.gold >= cost;
            const isButtonDisabled = isMaxed || !hasEnoughGold;

            const card = document.createElement("div");
            card.className = "market-card"; 
            
            card.innerHTML = `
                <div class="market-info">
                    <span class="item-name">${def.name} <span style="color: #ffcc00;">(Lvl ${currentLevel}/${def.maxLevel})</span></span>
                    <span class="region-desc" style="margin-top: 4px; display:block;">${def.desc}</span>
                </div>
                <div class="market-actions">
                    <button class="trade-btn buy" id="btn-up-${key}" ${isButtonDisabled ? 'disabled' : ''}>
                        ${isMaxed ? 'MAXED' : `Buy (${cost}g)`}
                    </button>
                </div>
            `;

            this.modalList.appendChild(card);

            if (!isButtonDisabled) {
                document.getElementById(`btn-up-${key}`).addEventListener("click", () => this.purchaseUpgrade(key));
            }
        }
    },

    // Core upgrade processing state loop
    purchaseUpgrade(type) {
        const currentLevel = window.playerInventory.upgrades[type] || 0;
        const cost = this.getUpgradeCost(type, currentLevel);

        if (window.playerInventory.gold < cost) return alert("You don't have enough gold to afford this upgrade!");

        // Apply cost deduction mutations
        window.playerInventory.gold -= cost;
        window.playerInventory.upgrades[type] += 1;

        // Post-purchase attribute calculation recalculation hooks
        if (type === "caravan") {
            window.playerInventory.maxCargoSpace = 15 + (window.playerInventory.upgrades.caravan * 5);
        }

        // Trigger synchronization updates across layout layers
        window.mainEngine.updateHUD();
        this.renderUpgradesList();
        
        // Write state data directly into browser cache systems
        this.saveGameData();
        alert(`Upgrade purchased successfully! level increased.`);
    },

    // --- WRITING DATA STATE INTO SERIALIZED CACHE ---
    saveGameData() {
        const saveString = JSON.stringify({
            gold: window.playerInventory.gold,
            day: window.playerInventory.day,
            location: window.playerInventory.location,
            cargo: window.playerInventory.cargo,
            maxCargoSpace: window.playerInventory.maxCargoSpace,
            upgrades: window.playerInventory.upgrades,
            activeBoom: window.eventEngine.activeBoom
        });
        localStorage.setItem("eloria_merchant_save_v1", saveString);
    },

    // --- PARSING CACHED DATA BACK INTO THE ENGINE ACTIVE CONTEXT ---
    loadGameData() {
        const rawSave = localStorage.getItem("eloria_merchant_save_v1");
        if (!rawSave) return false; // Fail state drop back out if no save exists

        try {
            const parsedData = JSON.parse(rawSave);
            
            // Re-inflate core target values safely
            window.playerInventory.gold = parsedData.gold;
            window.playerInventory.day = parsedData.day;
            window.playerInventory.location = parsedData.location;
            window.playerInventory.cargo = parsedData.cargo;
            window.playerInventory.maxCargoSpace = parsedData.maxCargoSpace || 15;
            window.playerInventory.upgrades = parsedData.upgrades || { caravan: 0, guards: 0, boots: 0 };
            if (parsedData.activeBoom) {
                window.eventEngine.activeBoom = parsedData.activeBoom;
            }
            
            return true;
        } catch (error) {
            console.error("Save state data corruption detected:", error);
            return false;
        }
    },

    purgeSaveData() {
        if (confirm("Are you entirely sure you wish to wipe out your career profile data? This action is permanent!")) {
            localStorage.removeItem("eloria_merchant_save_v1");
            window.location.reload(); // Refresh viewport layout states automatically
        }
    }
};
