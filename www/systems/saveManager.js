class SaveManager {
    static save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }
    static load(key, defaultValue) {
        const raw = localStorage.getItem(key);
        if(!raw) return defaultValue;
        try {
            return JSON.parse(raw);
        } catch {
            return defaultValue;
        }
    }
}
