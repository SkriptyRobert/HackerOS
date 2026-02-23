/**
 * GlobalState.js
 * Tracks world-level variables that persist across sessions.
 * Examples: Corporate Dominance, Public Panic, Gov Surveillance Level.
 */
export default class GlobalState {
    constructor(emitter) {
        this.emitter = emitter;
        this.data = {
            corpDominance: 50,    // 0-100%
            publicPanic: 10,      // 0-100%
            govSurveillance: 20,  // 0-100%
            marketStability: 80,  // 0-100%
            day: 1
        };
    }

    get(key) {
        return this.data[key];
    }

    set(key, value) {
        if (this.data[key] !== value) {
            this.data[key] = value;
            this.emitter.emit('global-state-changed', { key, value });
            this._checkThresholds(key, value);
        }
    }

    modify(key, delta) {
        if (typeof this.data[key] === 'number') {
            const newValue = Math.max(0, Math.min(100, this.data[key] + delta));
            this.set(key, newValue);
        }
    }

    _checkThresholds(key, value) {
        // Trigger events based on thresholds
        if (key === 'corpDominance' && value > 60) {
            this.emitter.emit('world-event', { type: 'CORP_DOMINANCE_HIGH', message: 'MegaCorp security protocols upgraded globally.' });
        }
        if (key === 'publicPanic' && value > 80) {
            this.emitter.emit('world-event', { type: 'MARKET_CRASH', message: 'Stock market suspended due to panic.' });
        }
    }

    serialize() {
        return this.data;
    }

    deserialize(data) {
        if (data) {
            this.data = { ...this.data, ...data };
        }
    }
}
