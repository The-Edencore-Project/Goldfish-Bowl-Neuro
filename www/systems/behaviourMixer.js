class BehaviourMixer {
    static mix(baseState, neuroPrediction, nowMs) {
        const happinessBias = neuroPrediction[0];
        const hungerSensitivity = neuroPrediction[1];
        const attentionBias = neuroPrediction[2];

        const hunger = Math.min(1, Math.max(0, baseState.hunger * hungerSensitivity));
        const happiness = Math.min(1, Math.max(0, baseState.happiness + ((happinessBias - 0.5) * 0.35)));
        const cleanliness = baseState.cleanliness;

        // Attention is driven by BOTH the model AND visible needs, so it actually fires.
        const needsAttention = baseState.happiness < 0.35 || baseState.hunger > 0.75;
        const wantsAttention = needsAttention && attentionBias > 0.45;

        return {
            hunger,
            happiness,
            cleanliness,
            wantsAttention
        };
    }
}