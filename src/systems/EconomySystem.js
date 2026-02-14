/**
 * EconomySystem v2 – credits, passive income, recurring costs
 */
export default class EconomySystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.credits = 50; // Start with a small amount
        this.totalEarned = 0;
        this.totalSpent = 0;

        // Passive income tracking
        this.implantedTargets = 0;
        this.passiveIncomeRate = 0; // credits per minute
        this.lastPassiveTick = Date.now();
    }

    getCredits() {
        return this.credits;
    }

    addCredits(amount) {
        this.credits += amount;
        this.totalEarned += amount;
        this.emitter.emit('credits-changed', this.credits);
    }

    earnCredits(amount) {
        this.addCredits(amount);
    }


    spendCredits(amount) {
        if (this.credits < amount) return false;
        this.credits -= amount;
        this.totalSpent += amount;
        this.emitter.emit('credits-changed', this.credits);
        return true;
    }

    /**
     * Add an implanted target for passive income
     */
    addImplant() {
        this.implantedTargets++;
        this.emitter.emit('implant-added', this.implantedTargets);
    }

    /**
     * Update passive income based on botnet level
     */
    updatePassiveIncome(botnetLevel) {
        if (botnetLevel === 0 || this.implantedTargets === 0) {
            this.passiveIncomeRate = 0;
            return 0;
        }
        this.passiveIncomeRate = this.implantedTargets * 5 * botnetLevel;

        const now = Date.now();
        const elapsed = (now - this.lastPassiveTick) / 60000; // minutes
        const earned = Math.floor(this.passiveIncomeRate * elapsed);

        if (earned > 0) {
            this.addCredits(earned);
            this.lastPassiveTick = now;
        }

        return earned;
    }

    /**
     * Tick passive income – call periodically
     */
    tickPassiveIncome(botnetLevel) {
        return this.updatePassiveIncome(botnetLevel);
    }

    getStats() {
        return {
            credits: this.credits,
            totalEarned: this.totalEarned,
            totalSpent: this.totalSpent,
            implantedTargets: this.implantedTargets,
            passiveIncomeRate: this.passiveIncomeRate
        };
    }

    serialize() {
        return {
            credits: this.credits,
            totalEarned: this.totalEarned,
            totalSpent: this.totalSpent,
            implantedTargets: this.implantedTargets,
            lastPassiveTick: this.lastPassiveTick
        };
    }

    deserialize(data) {
        if (data) {
            this.credits = data.credits || 50;
            this.totalEarned = data.totalEarned || 0;
            this.totalSpent = data.totalSpent || 0;
            this.implantedTargets = data.implantedTargets || 0;
            this.lastPassiveTick = data.lastPassiveTick || Date.now();
        }
    }
}
