// --- INITIAL GAME STATE OBJECT ---
const gameState = {
    player: {
        gold: 100,
        day: 1,
        location: "The Citadel of Light"
    },
    regions: [
        { name: "The Citadel of Light", desc: "Lush capital territory, central trading hub." },
        { name: "The Frozen Reach", desc: "Icy northern landscape rich in rare minerals." },
        { name: "The Iron Horde Lands", desc: "Industrial wasteland with heavily guarded fortifications." },
        { name: "The Sands of Aethel", desc: "Vast desert home to ancient tech and scorching heat." },
        { name: "Sylvara", desc: "Dense, untamed southern jungles full of exotic goods." }
    ]
};

// --- CACHED DOM COMPONENT ELEMENTS ---
const elements = {
    gold: document.getElementById("stat-gold"),
    day: document.getElementById("stat-day"),
    location: document.getElementById("stat-location"),
    regionList: document.getElementById("region-list"),
    overlay: document.getElementById("travel-overlay"),
    overlayText: document.getElementById("overlay-text")
};

// --- DYNAMIC REGION RENDER ENGINE ---
function renderRegions() {
    elements.regionList.innerHTML = ""; // Clear active template frame markup grid

    gameState.regions.forEach(region => {
        const isCurrent = region.name === gameState.player.location;
        
        // Generate styled list components layout
        const card = document.createElement("div");
        card.className = `region-card ${isCurrent ? 'current' : ''}`;
        
        card.innerHTML = `
            <div class="region-info">
                <span class="region-name">${region.name}</span>
                <span class="region-desc">${region.desc}</span>
            </div>
            <button class="travel-status-btn">
                ${isCurrent ? 'Current' : 'Travel'}
            </button>
        `;

        // Attach controller listeners if target node card loop is viable path
        if (!isCurrent) {
            card.addEventListener("click", () => handleTravel(region.name));
        }

        elements.regionList.appendChild(card);
    });
}

// --- SYNC ENGINE DATA TO HEAD DISPLAY ---
function updateHUD() {
    elements.gold.textContent = gameState.player.gold;
    elements.day.textContent = gameState.player.day;
    elements.location.textContent = gameState.player.location;
}

// --- TRAVEL SIMULATION STATE STATE MACHINE ACTION ---
function handleTravel(destination) {
    if (destination === gameState.player.location) return;

    // Trigger visual overlay blocks to mask execution rendering jumps
    elements.overlayText.textContent = `Traveling to ${destination}...`;
    elements.overlay.classList.remove("hidden");

    // Execute clock delay step frame sequence for engine pacing realism
    setTimeout(() => {
        // Data Mutation Layer Changes
        gameState.player.location = destination;
        gameState.player.day += 1;

        // Force layout rerender sync update loops
        updateHUD();
        renderRegions();

        // Safely pull curtain away via engine state opacity animation hook
        elements.overlay.classList.add("hidden");
    }, 1200); 
}

// --- MAIN RUNNER INITIALIZATION BOOT STRAP ---
function initGame() {
    updateHUD();
    renderRegions();
}

// Spark system execution setup stack loop context
document.addEventListener("DOMContentLoaded", initGame);
