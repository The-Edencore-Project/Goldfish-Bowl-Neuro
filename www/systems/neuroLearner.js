class NeuroLearner {
    constructor() {
        this.model = null;
        this.dataset = SaveManager.load("neuroDataset", []);
        this.ready = false;
        this.training = false;
        this.lastLoss = null;
    }

    async initModel() {
        try {
            if (typeof tf === "undefined") throw new Error("TensorFlow.js not loaded");

            this.model = tf.sequential();
            this.model.add(tf.layers.dense({ inputShape: [4], units: 8, activation: "relu" }));
            this.model.add(tf.layers.dense({ units: 4, activation: "relu" }));
            this.model.add(tf.layers.dense({ units: 3, activation: "sigmoid" }));
            this.model.compile({ optimizer: tf.train.adam(0.005), loss: "meanSquaredError" });

            this.ready = true;
            console.log("NeuroLearner ready. dataset size =", this.dataset.length);
        } catch (e) {
            console.warn("TFJS FAILED TO LOAD, FALLBACK MODE ACTIVE:", e.message);
            this.ready = false;
        }
    }

    addSample(inputArray, outputArray) {
        if (!Array.isArray(inputArray) || inputArray.length !== 4) return;
        if (!Array.isArray(outputArray) || outputArray.length !== 3) return;

        this.dataset.push({
            x: inputArray.map(Number),
            y: outputArray.map(Number)
        });

        if (this.dataset.length > 300) this.dataset.shift();
        SaveManager.save("neuroDataset", this.dataset);
    }

    async train() {
        if (!this.ready || this.training) return;
        if (this.dataset.length < 15) return;

        this.training = true;
        let xs = null;
        let ys = null;
        try {
            xs = tf.tensor2d(this.dataset.map(d => d.x));
            ys = tf.tensor2d(this.dataset.map(d => d.y));
            const history = await this.model.fit(xs, ys, {
                epochs: 30,
                shuffle: true,
                verbose: 0
            });
            if (history && history.history && history.history.loss) {
                const losses = history.history.loss;
                this.lastLoss = losses[losses.length - 1];
            }
        } catch (e) {
            console.warn("Training failed:", e.message);
        } finally {
            if (xs) xs.dispose();
            if (ys) ys.dispose();
            this.training = false;
        }
    }

    predict(inputArray) {
        if (!this.ready || !this.model) return [0.5, 0.5, 0.5];
        try {
            const result = tf.tidy(() => {
                const t = tf.tensor2d([inputArray]);
                const pred = this.model.predict(t);
                return Array.from(pred.dataSync());
            });
            if (!result || result.length !== 3) return [0.5, 0.5, 0.5];
            return result;
        } catch (e) {
            return [0.5, 0.5, 0.5];
        }
    }

    getPersonalityLabel() {
        if (!this.ready || this.dataset.length < 20) return "Still learning you…";
        const avg = [0, 0, 0];
        for (const d of this.dataset) {
            avg[0] += d.y[0];
            avg[1] += d.y[1];
            avg[2] += d.y[2];
        }
        const n = this.dataset.length;
        avg[0] /= n; avg[1] /= n; avg[2] /= n;

        const happy = avg[0];
        const greedy = 1 - avg[1];
        const needy = avg[2];

        if (needy > 0.6) return "Clingy — wants attention often";
        if (greedy > 0.6 && happy > 0.55) return "Greedy but content";
        if (greedy > 0.6) return "Always hungry";
        if (happy > 0.65) return "Chill and happy";
        if (happy < 0.35) return "Shy and withdrawn";
        return "Easygoing";
    }

    resetPersonality() {
        this.dataset = [];
        SaveManager.save("neuroDataset", []);
        if (this.model) {
            try { this.model.dispose(); } catch {}
        }
        this.model = null;
        this.ready = false;
        this.lastLoss = null;
    }
}