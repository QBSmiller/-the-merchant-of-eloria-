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
            this.onResolveCallback();
        }
    },

    triggerEvent(type, destination) {
        this.choicesContainer.innerHTML = "";
        this.modal.classList.remove("hidden");

        if (type === "BANDITS") {
            this.title.textContent = "⚠️ Bandit Ambush!";
            this.desc.textContent = "A group of masked highwaymen block your path, demanding tribute to pass through these borders safely!";
            this.addChoice("Pay Ransom (Lose 30 Gold)", () => this.resolveBandits("PAY"));
            this.addChoice("Attempt to Flee", () => this.resolveBandits("FLEE"));
        } 
        else if (type === "BOOM") {
            const items = Object.keys(window.playerInventory.cargo);
            const chosenItem = items[Math.floor(Math.random() * items.length)];
            this.activeBoom.item = chosenItem;
            this.activeBoom.daysLeft = 3;
            this.title.textContent = "📈 Market Speculation";
            this.desc.textContent = `Word reaches you that a critical supply shortage has occurred. Global demand for [${chosenItem}] has skyrocketed! Prices will scale up massively for the next 3 days!`;
            this.addChoice("Proceed to Market", () => this.closeModal());
        } 
        else if (type === "CARGO") {
            const items = Object.keys(window.playerInventory.cargo);
            const foundItem = items[Math.floor(Math.random() * items.length)];
            this.title.textContent = "📦 Abandoned Wreckage";
            
            if (window.playerInventory.getCurrentCargoCount() < window.playerInventory.maxCargoSpace) {
                window.playerInventory.cargo[foundItem] += 1;
                this.desc.textContent = `You stumble across an overturned transport wagon. Rifling through the broken crates, you manage to salvage 1x [${foundItem}] and secure it safely into your inventory hold!`;
            } else {
                this.desc.textContent = `You spot an abandoned crate containing rare supplies, but your cargo inventory hold is completely full! You are forced to leave the salvage behind.`;
            }
            this.addChoice("Continue Journey", () => this.closeModal());
        }
    },

    resolveBandits(action) {
        if (action === "PAY") {
            window.playerInventory.gold = Math.max(0, window.playerInventory.gold - 30);
            alert("You hand over the coin. The bandits mock you but step aside.");
            window.upgradeEngine.saveGameData(); // Save mutations instantly
            this.closeModal();
        } 
        else if (action === "FLEE") {
            // DYNAMIC INTELLIGENT HOOK: Read mercenary guard levels to boost base 60% fleeing check odds (+15% per tier)
            const guardLevel = window.playerInventory.upgrades.guards || 0;
            const finalizedEscapeChance = Math.min(0.95, 0.60 + (guardLevel * 0.15));

            if (Math.random() < finalizedEscapeChance) {
                alert(`Flee success! ${guardLevel > 0 ? 'Your guards protected your carriage flank, letting you' : 'You'} whipped your mount forward and escaped unharmed!`);
                this.closeModal();
            } else {
                window.playerInventory.gold = Math.max(0, window.playerInventory.gold - 15);
                let itemStolen = "None";
                for (let item in window.playerInventory.cargo) {
                    if (window.playerInventory.cargo[item] > 0) {
                        window.playerInventory.cargo[item]--;
                        itemStolen = item;
                        break;
                    }
                }
                alert(`Caught! The bandits run you down, roughing you up for 15 Gold and stealing 1x [${itemStolen}] from your inventory bags before leaving.`);
                window.upgradeEngine.saveGameData(); // Save mutations instantly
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
        this.onResolveCallback();
    }
};
