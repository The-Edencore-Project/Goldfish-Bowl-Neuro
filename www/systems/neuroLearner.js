class NeuroLearner {
    constructor() {
        this.model = null;
        this.dataset = SaveManager.load("neuroDataset", []);
        this.ready = false;
    }
    async initModel() {
        try {
            this.model = tf.sequential();
            this.model.add(tf.layers.dense({inputShape:[4], units:8, activation:"relu"}));
            this.model.add(tf.layers.dense({units:4, activation:"relu"}));
            this.model.add(tf.layers.dense({units:3, activation:"sigmoid"}));
            this.model.compile({optimizer:tf.train.adam(0.005), loss:"meanSquaredError"});
            this.ready = true;
        } catch(e) {
            console.log("TFJS FAILED TO LOAD, FALLBACK MODE ACTIVE");
            this.ready = false;
        }
    }
    addSample(inputArray, outputArray) {
        this.dataset.push({x:inputArray,y:outputArray});
        if(this.dataset.length > 300) this.dataset.shift();
        SaveManager.save("neuroDataset", this.dataset);
    }
    async train() {
        if(!this.ready || this.dataset.length < 15) return;
        const xs = tf.tensor2d(this.dataset.map(d=>d.x));
        const ys = tf.tensor2d(this.dataset.map(d=>d.y));
        await this.model.fit(xs,ys,{epochs:60, shuffle:true, verbose:0});
        xs.dispose();
        ys.dispose();
    }
    predict(inputArray) {
        if(!this.ready) return [0.5,0.5,0.5];
        const tensorInput = tf.tensor2d([inputArray]);
        const prediction = this.model.predict(tensorInput);
        const result = Array.from(prediction.dataSync());
        tensorInput.dispose();
        prediction.dispose();
        return result;
    }
    resetPersonality() {
        this.dataset = [];
        SaveManager.save("neuroDataset", []);
    }
}
