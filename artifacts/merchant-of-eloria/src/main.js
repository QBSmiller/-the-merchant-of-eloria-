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
        
        const card = document.createElement("div");
        card.className = "market-card";
        card.innerHTML = `
            <div class="market-info">
                <span class="item-name">${item}</span>
                <span class="item-stock">In Hold: ${stockCount}</span>
            </div>
            <div class="market-actions">
                <button class="trade-btn buy" id="buy-${item.replace(/\s+/g, '')}">Buy (${prices.buy}g)</button>
                <button class="trade-btn sell" id="sell-${item.replace(/\s+/g, '')}">Sell (${prices.sell}g)</button>
            </div>
        `;
        
        elements.marketList.appendChild(card);

        // Bind interactive buying/selling transaction loops
        document.getElementById(`buy-${item.replace(/\s+/g, '')}`).addEventListener("click", () => transactionItem(item, 'BUY'));
        document.getElementById(`sell-${item.replace(/\s+/g, '')}`).addEventListener("click", () => transactionItem(item, 'SELL'));
    }
}

// --- BUY & SELL TRANSACTION HANDLER MOCK ---
function transactionItem(itemName, mode) {
    const priceSet = localMarketPrices[itemName];
    if (!priceSet) return;

    if (mode === 'BUY') {
        // Validation boundary rule checks
        if (window.playerInventory.gold < priceSet.buy) return alert("Not enough gold!");
        if (window.playerInventory.getCurrentCargoCount() >= window.playerInventory.maxCargoSpace) return alert("Cargo hold is completely full!");

        // Execute modifications
        window.playerInventory.gold -= priceSet.buy;
        window.playerInventory.cargo[itemName] += 1;
    } else if (mode === 'SELL') {
        // Validation boundary rule checks
        if (window.playerInventory.cargo[itemName] <= 0) return alert("You don't have this item to sell!");

        // Execute modifications
        window.playerInventory.gold += priceSet.sell;
        window.playerInventory.cargo[itemName] -= 1;
    }

    // Refresh rendering outputs to stay synchronous
    updateHUD();
    renderMarket();
}

// --- MOVEMENT ENGINE TRANSITION CONTROLLER ---
function handleTravel(destination) {
    elements.overlayText.textContent = `Navigating toward ${destination}...`;
    elements.overlay.classList.remove("hidden");

    setTimeout(() => {
        window.playerInventory.location = destination;
        window.playerInventory.day += 1;

        // Force eco model computations to reset inside target territory
        localMarketPrices = window.marketEngine.generateRegionalMarket(destination);

        updateHUD();
        renderRegions();
        renderMarket();

        elements.overlay.classList.add("hidden");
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
    // Generate base economy numbers for baseline city starting point
    localMarketPrices = window.marketEngine.generateRegionalMarket(window.playerInventory.location);
    
    // Wire tab tap elements explicitly
    elements.tabTravel.addEventListener("click", () => switchTab('TRAVEL'));
    elements.tabMarket.addEventListener("click", () => switchTab('MARKET'));

    updateHUD();
    renderRegions();
    renderMarket();
}

document.addEventListener("DOMContentLoaded", initGame);
