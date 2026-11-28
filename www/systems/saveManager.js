class SaveManager {
    static save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.warn("SaveManager.save failed:", e);
            return false;
        }
    }

    static load(key, defaultValue) {
        const raw = localStorage.getItem(key);
        if (!raw) return defaultValue;
        try {
            return JSON.parse(raw);
        } catch {
            return defaultValue;
        }
    }

    static remove(key) {
        localStorage.removeItem(key);
    }
}