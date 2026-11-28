class BehaviourMixer {
    static mix(baseState, neuroPrediction) {
        const happinessBias = neuroPrediction[0];
        const hungerSensitivity = neuroPrediction[1];
        const attentionBias = neuroPrediction[2];
        return {
            hunger: Math.min(1, Math.max(0, baseState.hunger * hungerSensitivity)),
            happiness: Math.min(1, Math.max(0, baseState.happiness + ((happinessBias - 0.5) * 0.35))),
            cleanliness: baseState.cleanliness,
            wantsAttention: attentionBias > 0.62
        };
    }
}
