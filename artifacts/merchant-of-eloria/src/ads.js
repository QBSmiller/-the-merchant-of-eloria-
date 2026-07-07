// --- MONETIZATION & AD ADAPTER ENGINE ---
window.adEngine = {
    travelTripCounter: 0,

    init() {
        this.showBannerAd();
    },

    // Standard baseline responsive banner handler
    showBannerAd() {
        console.log("AdEngine: Requesting refreshing banner ad payload...");
        const bannerElement = document.getElementById("banner-ad");
        if (bannerElement) {
            bannerElement.innerHTML = `
                <div class="banner-ad-content">
                    <span class="ad-tag">AMPLIFY ADS</span>
                    <span class="ad-text">Upgrade to Premium Caravan for an Ad-Free Journey!</span>
                </div>
            `;
        }
    },

    // High-yield full screen modal orchestrator
    showInterstitialAd(onAdClosedCallback) {
        console.log("AdEngine: Intercepting execution thread to stream Interstitial Ad...");
        
        const adOverlay = document.getElementById("interstitial-ad");
        const actionBtn = document.getElementById("btn-close-interstitial");
        
        if (!adOverlay || !actionBtn) {
            return onAdClosedCallback(); // Safety fallback escape route
        }

        // Drop view hidden locks to reveal interstitial modal overlay
        adOverlay.classList.remove("hidden");

        // Clone the button first to strip any accumulated prior event listeners
        const structuralClone = actionBtn.cloneNode(true);
        actionBtn.parentNode.replaceChild(structuralClone, actionBtn);

        // Lock the clone during countdown and run the timer against the live DOM node
        let bypassTimer = 3;
        structuralClone.disabled = true;
        structuralClone.textContent = `Skipping available in ${bypassTimer}s...`;

        const countdownThread = setInterval(() => {
            bypassTimer--;
            if (bypassTimer <= 0) {
                clearInterval(countdownThread);
                structuralClone.disabled = false;
                structuralClone.textContent = "Close Advertisement ×";
                structuralClone.style.backgroundColor = "#ffcc00";
                structuralClone.style.color = "#121212";
            } else {
                structuralClone.textContent = `Skipping available in ${bypassTimer}s...`;
            }
        }, 1000);

        structuralClone.addEventListener("click", () => {
            structuralClone.disabled = true; // Block any re-entry immediately
            adOverlay.classList.add("hidden");
            console.log("AdEngine: Interstitial closed safely. Resuming primary game instance.");
            onAdClosedCallback(); // Return control frame back to core loop
        }, { once: true });
    },

    // Smart tracking gate logic system
    evaluateTripMonetization(wasEncounterTriggered, navigationCallback) {
        if (wasEncounterTriggered) {
            // Priority Route: Force immediate monetization check after an encounter ends
            this.showInterstitialAd(navigationCallback);
        } else {
            // Secondary Route: Increment counter index tracking steady safe journeys
            this.travelTripCounter++;
            if (this.travelTripCounter >= 5) {
                this.travelTripCounter = 0; // Reset index pool
                this.showInterstitialAd(navigationCallback);
            } else {
                navigationCallback(); // Bypass cleanly without interruptions
            }
        }
    }
};
