class FishFallbackBrain {
    constructor() {
        this.baseHunger = 0.5;
        this.baseHappiness = 0.5;
        this.baseCleanliness = 0.75;
    }
    update(dt) {
        this.baseHunger = Math.min(1, this.baseHunger + dt * 0.00008);
        this.baseCleanliness = Math.max(0, this.baseCleanliness - dt * 0.00003);
        this.baseHappiness -= dt * 0.00002;
        if(this.baseHunger < 0.3) this.baseHappiness -= dt * 0.00006;
        if(this.baseCleanliness < 0.3) this.baseHappiness -= dt * 0.00006;
        this.baseHappiness = Math.max(0, Math.min(1, this.baseHappiness));
    }
    feed() {
        this.baseHunger = Math.max(0, this.baseHunger - 0.45);
    }
    pet() {
        this.baseHappiness = Math.min(1, this.baseHappiness + 0.35);
    }
    clean() {
        this.baseCleanliness = 1;
    }
    getBaseState() {
        return {
            hunger: this.baseHunger,
            happiness: this.baseHappiness,
            cleanliness: this.baseCleanliness
        };
    }
}
