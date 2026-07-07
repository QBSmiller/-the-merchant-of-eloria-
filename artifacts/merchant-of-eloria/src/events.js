// --- RANDOM ENCOUNTER LOGIC CONTROLLER ---
window.eventEngine = {
    // Track ongoing environmental statuses across turns
    activeBoom: {
        item: null,
        daysLeft: 0
    },

    // Cache local dynamic reference hooks
    modal: null,
    title: null,
    desc: null,
    choicesContainer: null,
    onResolveCallback: null,

    init() {
        this.modal = document.getElementById("event-modal");
        this.title = document.getElementById("event-title");
        this.desc = document.getElementById("event-desc");
        this.choicesContainer = document.getElementById("event-choices");
    },

    // Decrement long-running state modifiers every step shift
    tickActiveEvents() {
        if (this.activeBoom.daysLeft > 0) {
            this.activeBoom.daysLeft--;
            if (this.activeBoom.daysLeft === 0) {
                this.activeBoom.item = null;
            }
        }
    },

    // Core execution gate called inside travel loops
    rollForEncounter(destination, onResolve) {
        this.tickActiveEvents();
        this.onResolveCallback = onResolve;

        // 30% Probability Check Gate
        if (Math.random() < 0.30) {
            const eventTypes = ["BANDITS", "BOOM", "CARGO"];
            const selectedType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            this.triggerEvent(selectedType, destination);
        } else {
            // Safe voyage outcome
            this.onResolveCallback();
        }
    },

    triggerEvent(type, destination) {
        this.choicesContainer.innerHTML = ""; // Flush action container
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
            this.closeModal();
        } 
        else if (action === "FLEE") {
            // 60% escape probability rate
            if (Math.random() < 0.60) {
                alert("You whip your mount forward, kicking up dust and successfully escaping into the horizon unharmed!");
                this.closeModal();
            } else {
                // Caught penalty: strip randomly targeted inventory unit or gold chunks
                window.playerInventory.gold = Math.max(0, window.playerInventory.gold - 15);
                
                // Seek out a held item to steal away
                let itemStolen = "None";
                for (let item in window.playerInventory.cargo) {
                    if (window.playerInventory.cargo[item] > 0) {
                        window.playerInventory.cargo[item]--;
                        itemStolen = item;
                        break;
                    }
                }

                alert(`Caught! The bandits run you down, roughing you up for 15 Gold and stealing 1x [${itemStolen}] from your inventory bags before leaving.`);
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
        this.onResolveCallback(); // Return context loop control back to master sequence
    }
};
