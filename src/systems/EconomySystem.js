/**
 * EconomySystem – validated credits, unique implants and capped passive income.
 */
const MAX_IMPLANTED_TARGETS = 20;
const MAX_PASSIVE_OFFLINE_MS = 2 * 60 * 60 * 1000;

export default class EconomySystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.credits = 50;
        this.totalEarned = 0;
        this.totalSpent = 0;

        this.implantedTargets = 0;
        this.implantedTargetIds = [];
        this.passiveIncomeRate = 0;
        this.passiveRemainder = 0;
        this.lastPassiveTick = Date.now();
    }

    getCredits() {
        return this.credits;
    }

    addCredits(amount) {
        if (!Number.isFinite(amount) || amount <= 0) return false;

        const credited = Math.floor(amount);
        if (credited <= 0) return false;

        this.credits += credited;
        this.totalEarned += credited;
        this.emitter.emit('credits-changed', this.credits);
        return true;
    }

    earnCredits(amount) {
        return this.addCredits(amount);
    }

    spendCredits(amount) {
        if (!Number.isFinite(amount) || amount <= 0) return false;

        const cost = Math.floor(amount);
        if (cost <= 0 || this.credits < cost) return false;

        this.credits -= cost;
        this.totalSpent += cost;
        this.emitter.emit('credits-changed', this.credits);
        return true;
    }

    hasImplant(targetId) {
        return typeof targetId === 'string' && this.implantedTargetIds.includes(targetId);
    }

    canAddImplant(targetId) {
        return typeof targetId === 'string'
            && targetId.trim().length > 0
            && !this.hasImplant(targetId)
            && this.implantedTargets < MAX_IMPLANTED_TARGETS;
    }

    /**
     * Registers one unique in-game target for passive income.
     * Legacy saves retain their old target count; new implants require an ID.
     */
    addImplant(targetId) {
        if (!this.canAddImplant(targetId)) return false;

        this.implantedTargetIds.push(targetId);
        this.implantedTargets = Math.min(
            MAX_IMPLANTED_TARGETS,
            this.implantedTargets + 1
        );
        this.emitter.emit('implant-added', this.implantedTargets);
        return true;
    }

    updatePassiveIncome(botnetLevel) {
        const now = Date.now();
        const level = Number.isFinite(botnetLevel) ? Math.max(0, Math.floor(botnetLevel)) : 0;

        if (level === 0 || this.implantedTargets === 0) {
            this.passiveIncomeRate = 0;
            this.passiveRemainder = 0;
            this.lastPassiveTick = now;
            return 0;
        }

        this.passiveIncomeRate = this.implantedTargets * 5 * level;

        const elapsedMs = Math.max(
            0,
            Math.min(now - this.lastPassiveTick, MAX_PASSIVE_OFFLINE_MS)
        );
        this.lastPassiveTick = now;

        const fractionalCredits =
            (this.passiveIncomeRate * elapsedMs) / 60000 + this.passiveRemainder;
        const earned = Math.floor(fractionalCredits);
        this.passiveRemainder = fractionalCredits - earned;

        if (earned > 0) this.addCredits(earned);
        return earned;
    }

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
            implantedTargetIds: this.implantedTargetIds,
            passiveRemainder: this.passiveRemainder,
            lastPassiveTick: this.lastPassiveTick
        };
    }

    deserialize(data) {
        if (!data || typeof data !== 'object') return;

        this.credits = Number.isFinite(data.credits) ? Math.max(0, Math.floor(data.credits)) : 50;
        this.totalEarned = Number.isFinite(data.totalEarned) ? Math.max(0, data.totalEarned) : 0;
        this.totalSpent = Number.isFinite(data.totalSpent) ? Math.max(0, data.totalSpent) : 0;
        this.implantedTargetIds = Array.isArray(data.implantedTargetIds)
            ? [...new Set(data.implantedTargetIds.filter(id => typeof id === 'string'))]
            : [];
        this.implantedTargets = Number.isFinite(data.implantedTargets)
            ? Math.max(this.implantedTargetIds.length, Math.floor(data.implantedTargets))
            : this.implantedTargetIds.length;
        this.passiveRemainder = Number.isFinite(data.passiveRemainder)
            ? Math.max(0, Math.min(0.999999, data.passiveRemainder))
            : 0;
        this.lastPassiveTick = Number.isFinite(data.lastPassiveTick)
            ? data.lastPassiveTick
            : Date.now();
    }
}
