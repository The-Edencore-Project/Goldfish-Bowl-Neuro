let lastTime = performance.now();
let idleTimer = 0;

const fallbackBrain = new FishFallbackBrain();
const neuroBrain = new NeuroLearner();

const goldfish = document.getElementById("goldfish");
const thoughtBubble = document.getElementById("thoughtBubble");

function getNormalisedInputs() {
    const saved = SaveManager.load("gameSave", {lastFeed:Date.now(), lastPet:Date.now(), lastClean:Date.now()});
    const now = Date.now();
    const timeSinceFeed = Math.min(1, (now - saved.lastFeed) / (1000 * 60 * 60 * 12));
    const timeSincePet = Math.min(1, (now - saved.lastPet) / (1000 * 60 * 60 * 8));
    const cleanlinessNormalised = fallbackBrain.baseCleanliness;
    const hour = new Date().getHours();
    const timeOfDay = hour >=7 && hour <=21 ? 1 : 0.25;
    return [timeSinceFeed, timeSincePet, cleanlinessNormalised, timeOfDay];
}

function gameLoop(currentTime) {
    const dt = currentTime - lastTime;
    lastTime = currentTime;
    idleTimer += dt;

    fallbackBrain.update(dt);
    const inputs = getNormalisedInputs();
    const neuroPrediction = neuroBrain.predict(inputs);
    const finalState = BehaviourMixer.mix(fallbackBrain.getBaseState(), neuroPrediction);

    document.getElementById("hungerValue").innerText = finalState.hunger.toFixed(2);
    document.getElementById("happinessValue").innerText = finalState.happiness.toFixed(2);
    document.getElementById("cleanlinessValue").innerText = finalState.cleanliness.toFixed(2);

    if(idleTimer > 12000) {
        idleTimer = 0;
        const targetOutput = [finalState.happiness, finalState.hunger, finalState.wantsAttention ? 0.85 : 0.3];
        neuroBrain.addSample(inputs, targetOutput);
        neuroBrain.train();
    }

    requestAnimationFrame(gameLoop);
}

async function startGame() {
    await neuroBrain.initModel();
    requestAnimationFrame(gameLoop);
}

document.getElementById("feedBtn").onclick = ()=>{
    const saveData = SaveManager.load("gameSave", {lastFeed:Date.now(), lastPet:Date.now(), lastClean:Date.now()});
    saveData.lastFeed = Date.now();
    SaveManager.save("gameSave", saveData);
    fallbackBrain.feed();
};
document.getElementById("petBtn").onclick = ()=>{
    const saveData = SaveManager.load("gameSave", {lastFeed:Date.now(), lastPet:Date.now(), lastClean:Date.now()});
    saveData.lastPet = Date.now();
    SaveManager.save("gameSave", saveData);
    fallbackBrain.pet();
};
document.getElementById("cleanBtn").onclick = ()=>{
    const saveData = SaveManager.load("gameSave", {lastFeed:Date.now(), lastPet:Date.now(), lastClean:Date.now()});
    saveData.lastClean = Date.now();
    SaveManager.save("gameSave", saveData);
    fallbackBrain.clean();
};
document.getElementById("resetPersonalityBtn").onclick = ()=>{
    neuroBrain.resetPersonality();
};

startGame();
