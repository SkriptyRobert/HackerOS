/**
 * ReputationSystem – tracks reputation, heat, and random events
 */
export default class ReputationSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.reputation = 0;
        this.heat = 0;
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;

        this.randomEvents = [
            { message: '⚠ ISP suspicious activity detected!', heatChange: 15, creditChange: 0 },
            { message: '🔓 Zero-day vulnerability found!', heatChange: 0, creditChange: 100 },
            { message: '🛡 Firewall patch deployed by target!', heatChange: 5, creditChange: -30 },
            { message: '📡 Proxy node compromised!', heatChange: 20, creditChange: 0 },
            { message: '💰 Crypto wallet found in dump!', heatChange: 0, creditChange: 150 },
            { message: '🕵 Fed agent sniffing traffic!', heatChange: 25, creditChange: 0 },
            { message: '📦 Data cache bonus!', heatChange: 0, creditChange: 75 },
            { message: '🔄 VPN tunnel rerouted successfully!', heatChange: -10, creditChange: 0 }
        ];
    }

    addReputation(amount) {
        this.reputation = Math.max(0, Math.min(100, this.reputation + amount));
        this.emitter.emit('reputation-changed', this.reputation);
    }

    addXP(amount) {
        this.xp += amount;
        while (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level++;
            this.xpToNext = Math.floor(this.xpToNext * 1.5);
            this.emitter.emit('level-up', this.level);
        }
        this.emitter.emit('xp-changed', { xp: this.xp, xpToNext: this.xpToNext, level: this.level });
    }

    addHeat(amount) {
        this.heat = Math.min(100, this.heat + amount);
        this.emitter.emit('heat-changed', this.heat);

        if (this.heat >= 100) {
            this.emitter.emit('heat-bust');
            this.onBust();
        } else if (this.heat >= 90) {
            this.triggerRaid();
        } else if (this.heat >= 75) {
            this.triggerTrace();
        } else if (this.heat >= 50) {
            this.emitter.emit('heat-warning', this.heat);
        }
    }

    coolHeat(amount) {
        this.heat = Math.max(0, this.heat - amount);
        this.emitter.emit('heat-changed', this.heat);
    }

    onBust() {
        // Critical failure state
        this.heat = 30;
        this.reputation = Math.max(0, this.reputation - 25);
        this.xp = Math.max(0, this.xp - 50); // XP Penalty
        this.emitter.emit('heat-changed', this.heat);
        this.emitter.emit('reputation-changed', this.reputation);
        this.emitter.emit('xp-changed', { xp: this.xp, xpToNext: this.xpToNext, level: this.level });

        this.emitter.emit('world-event', {
            type: 'FBI_BUST',
            message: 'CRITICAL FAILURE: System compromised. Assets frozen. Reputation loss.'
        });
    }

    triggerRaid() {
        // 5% chance per tick at high heat
        if (Math.random() < 0.05) {
            this.emitter.emit('world-event', {
                type: 'RAID_IMMINENT',
                message: 'WARNING: Physical raid detection! Purge logs immediately!'
            });
        }
    }

    triggerTrace() {
        // 10% chance per tick
        if (Math.random() < 0.10) {
            this.emitter.emit('world-event', {
                type: 'ACTIVE_TRACE',
                message: 'ALERT: Active trace detected. Disconnect recommended.'
            });
        }
    }

    checkRandomEvent() {
        // 20% chance of random event
        if (Math.random() < 0.20) {
            const event = this.randomEvents[Math.floor(Math.random() * this.randomEvents.length)];
            return event;
        }
        return null;
    }

    getLevel() {
        return this.level;
    }

    serialize() {
        return {
            reputation: this.reputation,
            heat: this.heat,
            level: this.level,
            xp: this.xp,
            xpToNext: this.xpToNext
        };
    }

    deserialize(data) {
        if (data) {
            this.reputation = data.reputation || 0;
            this.heat = data.heat || 0;
            this.level = data.level || 1;
            this.xp = data.xp || 0;
            this.xpToNext = data.xpToNext || 100;
        }
    }
}
