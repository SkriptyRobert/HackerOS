/**
 * PerformanceTracker – tracks quest performance for grading, combos, and failure states
 */
export default class PerformanceTracker {
    constructor(emitter) {
        this.emitter = emitter;
        this.reset();
    }

    reset() {
        this.questStartTime = 0;
        this.stepTimestamps = [];
        this.failedAttempts = 0;
        this.heatAccumulated = 0;
        this.comboCount = 0;
        this.lastStepTime = 0;
        this.comboWindow = 15000; // 15s window for combo
        this.approach = 'balanced'; // 'aggressive' | 'stealth' | 'balanced'
    }

    startQuest() {
        this.reset();
        this.questStartTime = Date.now();
        this.lastStepTime = Date.now();
    }

    recordStep() {
        const now = Date.now();
        const elapsed = now - this.lastStepTime;
        this.stepTimestamps.push(now);

        // Combo system
        if (elapsed < this.comboWindow) {
            this.comboCount++;
            this.emitter.emit('combo-hit', {
                count: this.comboCount,
                elapsed,
                multiplier: this.getComboMultiplier()
            });
        } else {
            if (this.comboCount > 1) {
                this.emitter.emit('combo-dropped', { count: this.comboCount });
            }
            this.comboCount = 0;
        }
        this.lastStepTime = now;
    }

    recordFail() {
        this.failedAttempts++;
        this.comboCount = 0;
        this.emitter.emit('combo-dropped', { count: 0, reason: 'fail' });
    }

    recordHeat(amount) {
        this.heatAccumulated += amount;
    }

    setApproach(approach) {
        if (['aggressive', 'stealth', 'balanced'].includes(approach)) {
            this.approach = approach;
        }
    }

    /**
     * Grade: S (perfect), A (fast, few fails), B (normal), C (slow/many fails)
     */
    calculateGrade(questDifficulty) {
        const totalTime = Date.now() - this.questStartTime;
        const expectedTime = questDifficulty * 45000; // 45s per difficulty level
        const timeRatio = totalTime / expectedTime;
        const failPenalty = this.failedAttempts * 0.2;
        const score = Math.max(0, 1 - timeRatio * 0.5 - failPenalty);

        if (score >= 0.9) return { grade: 'S', multiplier: 2.0, label: '★ LEGENDARY', score };
        if (score >= 0.7) return { grade: 'A', multiplier: 1.5, label: '◆ EXCELLENT', score };
        if (score >= 0.4) return { grade: 'B', multiplier: 1.2, label: '● GOOD', score };
        return { grade: 'C', multiplier: 1.0, label: '○ ADEQUATE', score };
    }

    /**
     * Combo multiplier: 1.0x base, up to 2.0x at 7+ combo
     */
    getComboMultiplier() {
        if (this.comboCount < 2) return 1.0;
        return 1.0 + Math.min(1.0, this.comboCount * 0.15);
    }

    /**
     * Risk vs Reward: aggressive approach = more rewards, more heat
     */
    getApproachMultipliers() {
        switch (this.approach) {
            case 'aggressive':
                return { rewardMult: 1.5, heatMult: 2.0, failMult: 1.3, label: '⚔ AGGRESSIVE' };
            case 'stealth':
                return { rewardMult: 0.8, heatMult: 0.4, failMult: 0.7, label: '🥷 STEALTH' };
            case 'balanced':
            default:
                return { rewardMult: 1.0, heatMult: 1.0, failMult: 1.0, label: '⚖ BALANCED' };
        }
    }

    getElapsedTime() {
        if (!this.questStartTime) return 0;
        return Date.now() - this.questStartTime;
    }

    getFormattedTime() {
        const ms = this.getElapsedTime();
        const secs = Math.floor(ms / 1000);
        const mins = Math.floor(secs / 60);
        return `${mins}:${String(secs % 60).padStart(2, '0')}`;
    }

    serialize() {
        return {
            questStartTime: this.questStartTime,
            stepTimestamps: this.stepTimestamps,
            comboCount: this.comboCount,
            lastStepTime: this.lastStepTime,
            failedAttempts: this.failedAttempts,
            heatAccumulated: this.heatAccumulated,
            approach: this.approach
        };
    }

    deserialize(data) {
        if (!data) return;
        this.questStartTime = data.questStartTime || 0;
        this.stepTimestamps = data.stepTimestamps || [];
        this.comboCount = data.comboCount || 0;
        this.lastStepTime = data.lastStepTime || Date.now();
        this.failedAttempts = data.failedAttempts || 0;
        this.heatAccumulated = data.heatAccumulated || 0;
        this.approach = data.approach || 'balanced';
    }
}
