// --- RANDOM ENCOUNTER LOGIC CONTROLLER ---
window.eventEngine = {
    activeBoom: { item: null, daysLeft: 0 },
    modal: null, title: null, desc: null, choicesContainer: null, onResolveCallback: null,

    init() {
        this.modal = document.getElementById("event-modal");
        this.title = document.getElementById("event-title");
        this.desc = document.getElementById("event-desc");
        this.choicesContainer = document.getElementById("event-choices");
    },

    tickActiveEvents() {
        if (this.activeBoom.daysLeft > 0) {
            this.activeBoom.daysLeft--;
            if (this.activeBoom.daysLeft === 0) this.activeBoom.item = null;
        }
    },

    rollForEncounter(destination, onResolve) {
        this.tickActiveEvents();
        this.onResolveCallback = onResolve;

        if (Math.random() < 0.30) {
            const eventTypes = ["BANDITS", "BOOM", "CARGO"];
            const selectedType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            this.triggerEvent(selectedType, destination);
        } else {
            // No encounter triggered: pass structural state control straight out to the 5-trip tracker evaluator
            window.adEngine.evaluateTripMonetization(false, this.onResolveCallback);
        }
    },

    triggerEvent(type, destination) {
        this.choicesContainer.innerHTML = "";
        this.modal.classList.remove("hidden");

        if (type === "BANDITS") {
            const currentGold = window.playerInventory.gold;
            const currentCargoMax = window.playerInventory.maxCargoSpace;
            const baseCargoMax = 15; // Starting carriage capacity

            // Base demand scales randomly between 20% and 50%
            const baseDemandPercent = Math.floor(Math.random() * (50 - 20 + 1)) + 20;

            // Conspicuous Carriage Modifier: larger carriages look richer!
            // Adds +5% demand for every 5 extra cargo slots upgraded beyond base capacity
            const cargoUpgradeFactor = Math.max(0, currentCargoMax - baseCargoMax);
            const carriageModifier = Math.floor(cargoUpgradeFactor / 5) * 5;

            // Clamp the final calculation between 20% and 75%
            const finalDemandPercent = Math.min(baseDemandPercent + carriageModifier, 75);
            const goldDemanded = Math.floor(currentGold * (finalDemandPercent / 100));

            this.pendingBanditDemand = goldDemanded;

            this.title.textContent = "⚠️ Bandit Ambush!";
            this.desc.textContent = `A ruthless band of highwaymen surrounds your caravan. Spotting your size-${currentCargoMax} carriage, they demand a tribute of ${finalDemandPercent}% of your wealth (${goldDemanded}g) to grant safe passage.`;
            this.addChoice(`Pay Tribute (-${goldDemanded}g)`, () => this.resolveBandits("PAY"));
            this.addChoice("Whip the Horses & Flee!", () => this.resolveBandits("FLEE"));
        } 
        else if (type === "BOOM") {
            const items = Object.keys(window.playerInventory.cargo);
            const chosenItem = items[Math.floor(Math.random() * items.length)];
            this.activeBoom.item = chosenItem;
            this.activeBoom.daysLeft = 3;
            this.title.textContent = "📈 Market Speculation";
            this.desc.textContent = `Word reaches you that global demand for [${chosenItem}] has skyrocketed! Prices will scale up massively for 3 days!`;
            this.addChoice("Proceed to Market", () => this.closeModal());
        } 
        else if (type === "CARGO") {
            const items = Object.keys(window.playerInventory.cargo);
            const foundItem = items[Math.floor(Math.random() * items.length)];
            this.title.textContent = "📦 Abandoned Wreckage";
            
            if (window.playerInventory.getCurrentCargoCount() < window.playerInventory.maxCargoSpace) {
                window.playerInventory.cargo[foundItem] += 1;
                this.desc.textContent = `You manage to salvage 1x [${foundItem}] and secure it safely into your inventory hold!`;
            } else {
                this.desc.textContent = `You spot an abandoned crate containing rare supplies, but your cargo inventory hold is completely full!`;
            }
            this.addChoice("Continue Journey", () => this.closeModal());
        }
    },

    resolveBandits(action) {
        if (action === "PAY") {
            const goldDemanded = this.pendingBanditDemand || 0;
            window.playerInventory.gold = Math.max(0, window.playerInventory.gold - goldDemanded);
            alert("You paid the toll. The bandits step aside... for now.");
            window.upgradeEngine.saveGameData();
            this.closeModal();
        } 
        else if (action === "FLEE") {
            // Escape odds can be boosted by hired guards from the upgrade system
            const guardCount = window.playerInventory.upgrades.guards || 0;
            const baseEscapeChance = 0.40; // 40% base chance to escape cleanly
            const guardBonus = guardCount * 0.15; // +15% safety factor per guard hired
            const finalEscapeChance = Math.min(baseEscapeChance + guardBonus, 0.85);

            if (Math.random() < finalEscapeChance) {
                alert("⚡ Incredible! You outmaneuvered the ambushers and left them eating dust!");
                window.upgradeEngine.saveGameData();
                this.closeModal();
            } else {
                // Brutal penalty: lose 75% of gold and all cargo is confiscated
                const goldLoss = Math.floor(window.playerInventory.gold * 0.75);
                window.playerInventory.gold = Math.max(0, window.playerInventory.gold - goldLoss);

                for (const item in window.playerInventory.cargo) {
                    window.playerInventory.cargo[item] = 0;
                }

                alert(`🛑 CAUGHT AND PLUNDERED! The highwaymen shot out your carriage wheels, confiscated all cargo from your hold, and looted 75% of your gold reserves (-${goldLoss}g).`);
                window.upgradeEngine.saveGameData();
                this.closeModal();
            }
        }
    },

    addChoice(text, actionHook) {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = text;
        btn.addEventListener("click", actionHook);
        this.choicesContainer.appendChild(btn);
    },

    closeModal() {
        this.modal.classList.add("hidden");
        // Force the immediate presentation of monetization breaks directly following combat clear resolution hooks
        window.adEngine.evaluateTripMonetization(true, this.onResolveCallback);
    }
};
