let lastTime = performance.now();
let trainingCheckTimer = 0;
let predictTimer = 0;
let saveTimer = 0;
let lastPrediction = [0.5, 0.5, 0.5];
let currentState = { hunger: 0.5, happiness: 0.5, cleanliness: 0.75, wantsAttention: false };

const SAVE_KEY = "gameSave";
const PREDICT_INTERVAL_MS = 1000;
const SAVE_INTERVAL_MS = 5000;
const TRAIN_INTERVAL_MS = 30000;

const fallbackBrain = new FishFallbackBrain();
const neuroBrain = new NeuroLearner();

const goldfish = document.getElementById("goldfish");
const thoughtBubble = document.getElementById("thoughtBubble");
const waterLayer = document.getElementById("waterLayer");

function getSaveData() {
    return SaveManager.load(SAVE_KEY, {
        lastFeed: Date.now(),
        lastPet: Date.now(),
        lastClean: Date.now(),
        fishState: null
    });
}

function persistSaveData(data) {
    SaveManager.save(SAVE_KEY, data);
}

function getNormalisedInputs() {
    const saved = getSaveData();
    const now = Date.now();

    const timeSinceFeed = Math.min(1, (now - saved.lastFeed) / (1000 * 60 * 60 * 12));
    const timeSincePet = Math.min(1, (now - saved.lastPet) / (1000 * 60 * 60 * 8));
    const timeSinceClean = Math.min(1, (now - saved.lastClean) / (1000 * 60 * 60 * 24));

    const cleanlinessNormalised = 1 - timeSinceClean;
    const hour = new Date().getHours();
    const timeOfDay = hour >= 7 && hour <= 21 ? 1 : 0.25;

    return [
        Math.max(0, Math.min(1, timeSinceFeed)),
        Math.max(0, Math.min(1, timeSincePet)),
        Math.max(0, Math.min(1, cleanlinessNormalised)),
        timeOfDay
    ];
}

function logSample() {
    const inputs = getNormalisedInputs();
    const base = fallbackBrain.getBaseState();
    const needsAttention = base.happiness < 0.35 || base.hunger > 0.75;

    neuroBrain.addSample(inputs, [
        Math.max(0, Math.min(1, base.happiness)),
        Math.max(0, Math.min(1, base.hunger)),
        needsAttention ? 0.9 : 0.2
    ]);
}

function getStatLabel(value, type) {
    if (type === "hunger") {
        if (value < 0.2) return "Full 😊";
        if (value < 0.5) return "Content";
        if (value < 0.75) return "Peckish";
        return "Starving! ⚠️";
    }
    if (type === "happiness") {
        if (value > 0.75) return "Joyful ✨";
        if (value > 0.4) return "Content";
        if (value > 0.2) return "Sad 😔";
        return "Depressed 💔";
    }
    if (type === "cleanliness") {
        if (value > 0.75) return "Crystal Clear 💧";
        if (value > 0.4) return "Slightly Murky";
        return "Dirty! 🦠";
    }
    return value;
}

function updateVisuals() {
    const hungerText = getStatLabel(currentState.hunger, "hunger");
    const happinessText = getStatLabel(currentState.happiness, "happiness");
    const cleanlinessText = getStatLabel(currentState.cleanliness, "cleanliness");

    const hungerEl = document.getElementById("hungerValue");
    const happinessEl = document.getElementById("happinessValue");
    const cleanlinessEl = document.getElementById("cleanlinessValue");

    hungerEl.innerText = hungerText;
    happinessEl.innerText = happinessText;
    cleanlinessEl.innerText = cleanlinessText;

    hungerEl.style.color = currentState.hunger > 0.75 ? "#ff6b6b" : "#ffffff";
    happinessEl.style.color = currentState.happiness < 0.4 ? "#ff6b6b" : "#ffffff";
    cleanlinessEl.style.color = currentState.cleanliness < 0.4 ? "#ff6b6b" : "#ffffff";

    goldfish.classList.remove("happy", "sad", "hungry");
    if (currentState.happiness > 0.65) goldfish.classList.add("happy");
    else if (currentState.happiness < 0.35) goldfish.classList.add("sad");
    if (currentState.hunger > 0.75) goldfish.classList.add("hungry");

    if (currentState.cleanliness < 0.4) waterLayer.classList.add("dirty");
    else waterLayer.classList.remove("dirty");

    if (currentState.wantsAttention) {
        let text = "I need something…";
        if (currentState.hunger > 0.75) text = "I'm hungry! 🍽️";
        else if (currentState.happiness < 0.35) text = "Play with me? 🥺";
        else if (currentState.cleanliness < 0.4) text = "It's dirty in here! 🧹";
        thoughtBubble.innerText = text;
        thoughtBubble.classList.add("visible");
    } else {
        thoughtBubble.classList.remove("visible");
    }
}

function gameLoop(currentTime) {
    const rawDt = currentTime - lastTime;
    lastTime = currentTime;

    const dtSec = Math.min(0.1, Math.max(0, rawDt / 1000));

    fallbackBrain.update(dtSec);

    predictTimer += rawDt;
    if (predictTimer >= PREDICT_INTERVAL_MS) {
        predictTimer = 0;
        const inputs = getNormalisedInputs();
        lastPrediction = neuroBrain.predict(inputs);
    }

    currentState = BehaviourMixer.mix(fallbackBrain.getBaseState(), lastPrediction, currentTime);
    updateVisuals();

    saveTimer += rawDt;
    if (saveTimer >= SAVE_INTERVAL_MS) {
        saveTimer = 0;
        const saved = getSaveData();
        saved.fishState = fallbackBrain.toSave();
        persistSaveData(saved);
    }

    trainingCheckTimer += rawDt;
    if (trainingCheckTimer >= TRAIN_INTERVAL_MS) {
        trainingCheckTimer = 0;
        if (!neuroBrain.training && neuroBrain.dataset.length >= 15) {
            neuroBrain.train();
        }
        document.getElementById("personalityValue").innerText = neuroBrain.getPersonalityLabel();
    }

    requestAnimationFrame(gameLoop);
}

async function startGame() {
    const saved = getSaveData();
    if (saved.fishState) {
        fallbackBrain.loadFromSave(saved.fishState);
    }

    await neuroBrain.initModel();

    lastPrediction = neuroBrain.predict(getNormalisedInputs());

    requestAnimationFrame(gameLoop);
}

function handleAction(actionName) {
    const saved = getSaveData();
    const now = Date.now();

    if (actionName === "feed") {
        saved.lastFeed = now;
        fallbackBrain.feed();
        RippleEffect.spawnCenterRipple();
        
        const foodLayer = document.getElementById("foodLayer");
        const food = document.createElement("img");
        food.src = "assets/images/food.png";
        food.className = "falling-food";
        foodLayer.appendChild(food);
        
        setTimeout(() => { food.remove(); }, 3000);

    } else if (actionName === "pet") {
        saved.lastPet = now;
        fallbackBrain.pet();
        RippleEffect.spawnCenterRipple();
    } else if (actionName === "clean") {
        saved.lastClean = now;
        fallbackBrain.clean();
        RippleEffect.spawnCenterRipple();
    }

    saved.fishState = fallbackBrain.toSave();
    persistSaveData(saved);

    logSample();

    const inputs = getNormalisedInputs();
    lastPrediction = neuroBrain.predict(inputs);
    currentState = BehaviourMixer.mix(fallbackBrain.getBaseState(), lastPrediction, now);
    updateVisuals();
}

document.getElementById("feedBtn").onclick = () => handleAction("feed");
document.getElementById("petBtn").onclick = () => handleAction("pet");
document.getElementById("cleanBtn").onclick = () => handleAction("clean");

document.getElementById("resetPersonalityBtn").onclick = () => {
    if (!confirm("Reset learned personality? This clears all training data.")) return;
    neuroBrain.resetPersonality();
    lastPrediction = [0.5, 0.5, 0.5];
    document.getElementById("personalityValue").innerText = neuroBrain.getPersonalityLabel();
};

startGame();