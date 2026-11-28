class FishFallbackBrain {
    constructor() {
        this.baseHunger = 0.5;
        this.baseHappiness = 0.5;
        this.baseCleanliness = 0.75;
        this.lastSaveAt = 0;
    }

    // dtSec = clamped seconds since last frame
    update(dtSec) {
        // Calm-pet pace: hunger fills ~1.0 in 6 hours, cleanliness drains ~1.0 in 10h
        this.baseHunger = Math.min(1, this.baseHunger + dtSec * (1 / (6 * 3600)));
        this.baseCleanliness = Math.max(0, this.baseCleanliness - dtSec * (1 / (10 * 3600)));

        let happinessDrift = -dtSec * (1 / (12 * 3600));

        if (this.baseHunger > 0.75) happinessDrift -= dtSec * (1 / (3 * 3600));
        if (this.baseCleanliness < 0.3) happinessDrift -= dtSec * (1 / (4 * 3600));
        if (this.baseHunger < 0.3) happinessDrift += dtSec * (1 / (4 * 3600));

        this.baseHappiness = Math.max(0, Math.min(1, this.baseHappiness + happinessDrift));
    }

    feed() {
        this.baseHunger = Math.max(0, this.baseHunger - 0.45);
        this.baseHappiness = Math.min(1, this.baseHappiness + 0.05);
    }

    pet() {
        this.baseHappiness = Math.min(1, this.baseHappiness + 0.35);
    }

    clean() {
        this.baseCleanliness = 1;
        this.baseHappiness = Math.min(1, this.baseHappiness + 0.05);
    }

    getBaseState() {
        return {
            hunger: this.baseHunger,
            happiness: this.baseHappiness,
            cleanliness: this.baseCleanliness
        };
    }

    toSave() {
        return {
            hunger: this.baseHunger,
            happiness: this.baseHappiness,
            cleanliness: this.baseCleanliness
        };
    }

    loadFromSave(data) {
        if (!data) return;
        if (typeof data.hunger === "number") this.baseHunger = Math.max(0, Math.min(1, data.hunger));
        if (typeof data.happiness === "number") this.baseHappiness = Math.max(0, Math.min(1, data.happiness));
        if (typeof data.cleanliness === "number") this.baseCleanliness = Math.max(0, Math.min(1, data.cleanliness));
    }
}