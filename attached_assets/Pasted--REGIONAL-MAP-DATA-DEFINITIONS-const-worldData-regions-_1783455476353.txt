// --- REGIONAL MAP DATA DEFINITIONS ---
const worldData = {
    regions: [
        { name: "The Citadel of Light", desc: "Lush capital territory, central trading hub." },
        { name: "The Frozen Reach", desc: "Icy northern landscape rich in rare minerals." },
        { name: "The Iron Horde Lands", desc: "Industrial wasteland with heavily guarded fortifications." },
        { name: "The Sands of Aethel", desc: "Vast desert home to ancient tech and scorching heat." },
        { name: "Sylvara", desc: "Dense, untamed southern jungles full of exotic goods." }
    ]
};

// --- RUNTIME TRANSACTION STATE STORAGE ---
let localMarketPrices = {};

// --- CACHED ELEMENT QUERY SELECTORS ---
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
    viewTravel: document.getElementById("view-travel"),
    viewMarket: document.getElementById("view-market")
};

// --- ENGINE HUD SYNC REFRESH LOOP ---
function updateHUD() {
    elements.gold.textContent = window.playerInventory.gold;
    elements.day.textContent = window.playerInventory.day;
    elements.location.textContent = window.playerInventory.location;
    elements.cargo.textContent = `${window.playerInventory.getCurrentCargoCount()} / ${window.playerInventory.maxCargoSpace}`;
}

// --- WORLD MAP VIEW GENERATOR ---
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

// --- MARKET RENDER INTERFACE ENGINE ---
function renderMarket() {
    elements.marketList.innerHTML = "";
    
    for (const item in window.playerInventory.cargo) {
        const stockCount = window.playerInventory.cargo[item];
        const prices = localMarketPrices[item] || { buy: 0, sell: 0 };
        
        // Append a warning flag in the market display view if the item is experiencing a Market Boom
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

// --- BUY & SELL TRANSACTION HANDLER ---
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

    updateHUD();
    renderMarket();
}

// --- INTERCEPTIVE TRAVEL ROUTER LOOP ---
function handleTravel(destination) {
    elements.overlayText.textContent = `Navigating toward ${destination}...`;
    elements.overlay.classList.remove("hidden");

    setTimeout(() => {
        // Run mutation engine calculation gates
        window.eventEngine.rollForEncounter(destination, () => {
            // This completion callback executes after any triggered event modal closes safely
            window.playerInventory.location = destination;
            window.playerInventory.day += 1;

            // Generate structural base economy arrays
            localMarketPrices = window.marketEngine.generateRegionalMarket(destination);

            // Intercept pricing layout variables if an economic Market Boom is currently active
            if (window.eventEngine.activeBoom.item) {
                const boomItem = window.eventEngine.activeBoom.item;
                if (localMarketPrices[boomItem]) {
                    localMarketPrices[boomItem].buy = Math.round(localMarketPrices[boomItem].buy * 2.5);
                    localMarketPrices[boomItem].sell = Math.round(localMarketPrices[boomItem].sell * 2.5);
                }
            }

            updateHUD();
            renderRegions();
            renderMarket();

            elements.overlay.classList.add("hidden");
        });
    }, 1200);
}

// --- PANEL SWITCH VIEW LINKERS ---
function switchTab(targetView) {
    if (targetView === 'TRAVEL') {
        elements.tabTravel.classList.add("active");
        elements.tabMarket.classList.remove("active");
        elements.viewTravel.classList.remove("hidden-view");
        elements.viewMarket.classList.add("hidden-view");
    } else {
        elements.tabTravel.classList.remove("active");
        elements.tabMarket.classList.add("active");
        elements.viewTravel.classList.add("hidden-view");
        elements.viewMarket.classList.remove("hidden-view");
    }
}

// --- ENGINE INITIALIZATION ENTRY BOOTSTRAP ---
function initGame() {
    window.eventEngine.init(); // Mount encounter interaction element selectors
    localMarketPrices = window.marketEngine.generateRegionalMarket(window.playerInventory.location);
    
    elements.tabTravel.addEventListener("click", () => switchTab('TRAVEL'));
    elements.tabMarket.addEventListener("click", () => switchTab('MARKET'));

    updateHUD();
    renderRegions();
    renderMarket();
}

document.addEventListener("DOMContentLoaded", initGame);
