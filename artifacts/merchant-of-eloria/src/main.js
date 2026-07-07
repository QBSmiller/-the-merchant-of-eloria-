const worldData = {
    regions: [
        { name: "The Citadel of Light", desc: "Lush capital territory, central trading hub." },
        { name: "The Frozen Reach", desc: "Icy northern landscape rich in rare minerals." },
        { name: "The Iron Horde Lands", desc: "Industrial wasteland with heavily guarded fortifications." },
        { name: "The Sands of Aethel", desc: "Vast desert home to ancient tech and scorching heat." },
        { name: "Sylvara", desc: "Dense, untamed southern jungles full of exotic goods." }
    ]
};

let localMarketPrices = {};

const elements = {
    gold: document.getElementById("stat-gold"),
    cargo: document.getElementById("stat-cargo"),
    day: document.getElementById("stat-day"),
    location: document.getElementById("stat-location"),
    regionList: document.getElementById("region-list"),
    marketList: document.getElementById("market-list"),
    overlay: document.getElementById("travel-overlay"),
    overlayText: document.getElementById("overlay-text"),
    tabTravel: document.getElementById("tab-travel"),
    tabMarket: document.getElementById("tab-market"),
    tabUpgrades: document.getElementById("tab-upgrades"), // Expanded selector
    viewTravel: document.getElementById("view-travel"),
    viewMarket: document.getElementById("view-market"),
    viewUpgrades: document.getElementById("view-upgrades") // Expanded selector
};

// Expose update metrics onto global layout loops for easy bridge calling access
window.mainEngine = {
    updateHUD() {
        elements.gold.textContent = window.playerInventory.gold;
        elements.day.textContent = window.playerInventory.day;
        elements.location.textContent = window.playerInventory.location;
        elements.cargo.textContent = `${window.playerInventory.getCurrentCargoCount()} / ${window.playerInventory.maxCargoSpace}`;
    }
};

function renderRegions() {
    elements.regionList.innerHTML = "";
    worldData.regions.forEach(region => {
        const isCurrent = region.name === window.playerInventory.location;
        const card = document.createElement("div");
        card.className = `region-card ${isCurrent ? 'current' : ''}`;
        
        card.innerHTML = `
            <div class="region-info">
                <span class="region-name">${region.name}</span>
                <span class="region-desc">${region.desc}</span>
            </div>
            <button class="travel-status-btn">${isCurrent ? 'Current' : 'Travel'}</button>
        `;

        if (!isCurrent) {
            card.addEventListener("click", () => handleTravel(region.name));
        }
        elements.regionList.appendChild(card);
    });
}

function renderMarket() {
    elements.marketList.innerHTML = "";
    for (const item in window.playerInventory.cargo) {
        const stockCount = window.playerInventory.cargo[item];
        const prices = localMarketPrices[item] || { buy: 0, sell: 0 };
        const isBooming = window.eventEngine.activeBoom.item === item;

        const card = document.createElement("div");
        card.className = "market-card";
        card.innerHTML = `
            <div class="market-info">
                <span class="item-name">${item} ${isBooming ? '🔥 (BOOM)' : ''}</span>
                <span class="item-stock">In Hold: ${stockCount}</span>
            </div>
            <div class="market-actions">
                <button class="trade-btn buy" id="buy-${item.replace(/\s+/g, '')}">Buy (${prices.buy}g)</button>
                <button class="trade-btn sell" id="sell-${item.replace(/\s+/g, '')}">Sell (${prices.sell}g)</button>
            </div>
        `;
        elements.marketList.appendChild(card);

        document.getElementById(`buy-${item.replace(/\s+/g, '')}`).addEventListener("click", () => transactionItem(item, 'BUY'));
        document.getElementById(`sell-${item.replace(/\s+/g, '')}`).addEventListener("click", () => transactionItem(item, 'SELL'));
    }
}

function transactionItem(itemName, mode) {
    const priceSet = localMarketPrices[itemName];
    if (!priceSet) return;

    if (mode === 'BUY') {
        if (window.playerInventory.gold < priceSet.buy) return alert("Not enough gold!");
        if (window.playerInventory.getCurrentCargoCount() >= window.playerInventory.maxCargoSpace) return alert("Cargo hold is completely full!");

        window.playerInventory.gold -= priceSet.buy;
        window.playerInventory.cargo[itemName] += 1;
    } else if (mode === 'SELL') {
        if (window.playerInventory.cargo[itemName] <= 0) return alert("You don't have this item to sell!");

        window.playerInventory.gold += priceSet.sell;
        window.playerInventory.cargo[itemName] -= 1;
    }

    window.mainEngine.updateHUD();
    renderMarket();
    window.upgradeEngine.saveGameData(); // Auto-save modifications
}

function handleTravel(destination) {
    elements.overlayText.textContent = `Navigating toward ${destination}...`;
    elements.overlay.classList.remove("hidden");

    // DYNAMIC INTELLIGENT HOOK: Reduce mobile rendering delays based on boot level tier speed settings
    const bootsLevel = window.playerInventory.upgrades.boots || 0;
    const transitionDelay = Math.max(450, 1200 - (bootsLevel * 250));

    setTimeout(() => {
        window.eventEngine.rollForEncounter(destination, () => {
            window.playerInventory.location = destination;

            // DYNAMIC INTELLIGENT HOOK: 25% chance per boot upgrade level to prevent spending a day resource tick
            const freeTravelChance = bootsLevel * 0.25;
            if (Math.random() >= freeTravelChance) {
                window.playerInventory.day += 1;
            } else {
                console.log("Enchanted Boots trait activated! Travel Day preserved.");
            }

            localMarketPrices = window.marketEngine.generateRegionalMarket(destination);

            if (window.eventEngine.activeBoom.item) {
                const boomItem = window.eventEngine.activeBoom.item;
                if (localMarketPrices[boomItem]) {
                    localMarketPrices[boomItem].buy = Math.round(localMarketPrices[boomItem].buy * 2.5);
                    localMarketPrices[boomItem].sell = Math.round(localMarketPrices[boomItem].sell * 2.5);
                }
            }

            window.mainEngine.updateHUD();
            renderRegions();
            renderMarket();
            window.upgradeEngine.saveGameData(); // Save final travel results state automatically

            elements.overlay.classList.add("hidden");
        });
    }, transitionDelay);
}

function switchTab(targetView) {
    // Flush activation vectors clean across layout groups
    elements.tabTravel.classList.remove("active");
    elements.tabMarket.classList.remove("active");
    elements.tabUpgrades.classList.remove("active");
    elements.viewTravel.classList.add("hidden-view");
    elements.viewMarket.classList.add("hidden-view");
    elements.viewUpgrades.classList.add("hidden-view");

    // Route target visibility selection tags explicit paths
    if (targetView === 'TRAVEL') {
        elements.tabTravel.classList.add("active");
        elements.viewTravel.classList.remove("hidden-view");
    } else if (targetView === 'MARKET') {
        elements.tabMarket.classList.add("active");
        elements.viewMarket.classList.remove("hidden-view");
    } else if (targetView === 'UPGRADES') {
        elements.tabUpgrades.classList.add("active");
        elements.viewUpgrades.classList.remove("hidden-view");
        window.upgradeEngine.renderUpgradesList(); // Ensure values draw accurately
    }
}

function initGame() {
    window.eventEngine.init();
    window.upgradeEngine.init();

    // Check if an existing save file exists in the user's browser storage
    const hasSave = window.upgradeEngine.loadGameData();
    if (hasSave) {
        console.log("Welcome back, Merchant. Profile loaded successfully.");
    } else {
        console.log("No profile detected. Initiating new career trajectory.");
    }

    localMarketPrices = window.marketEngine.generateRegionalMarket(window.playerInventory.location);
    
    elements.tabTravel.addEventListener("click", () => switchTab('TRAVEL'));
    elements.tabMarket.addEventListener("click", () => switchTab('MARKET'));
    elements.tabUpgrades.addEventListener("click", () => switchTab('UPGRADES'));

    window.mainEngine.updateHUD();
    renderRegions();
    renderMarket();
}

document.addEventListener("DOMContentLoaded", initGame);
