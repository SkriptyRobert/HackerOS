import { UPGRADE_DEFINITIONS, DIFFICULTY_THRESHOLDS } from '../data/UpgradeData.js';

/**
 * UpgradeSystem v3 – Exponential scaling, hard thresholds, visible impact
 */
export default class UpgradeSystem {
    constructor(emitter) {
        this.emitter = emitter;
        // Deep copy definitions to allow instance state
        this.upgrades = JSON.parse(JSON.stringify(UPGRADE_DEFINITIONS));
        this.difficultyThresholds = DIFFICULTY_THRESHOLDS;
    }

    getUpgrade(id) {
        return this.upgrades[id];
    }

    /**
     * Exponential cost scaling: baseCost * (multiplier ^ (level * 1.15))
     */
    getUpgradeCost(id) {
        const u = this.upgrades[id];
        if (!u) return Infinity;
        return Math.floor(u.baseCost * Math.pow(u.costMultiplier, u.level * 1.15));
    }

    purchaseUpgrade(id, economySystem) {
        const u = this.upgrades[id];
        if (!u || u.level >= u.maxLevel) return false;

        const cost = this.getUpgradeCost(id);
        if (!economySystem.spendCredits(cost)) return false;

        const oldLevel = u.level;
        u.level++;

        // Emit with before/after values for visible feedback
        const feedback = this._getUpgradeFeedback(id, oldLevel, u.level);
        this.emitter.emit('upgrade-purchased', {
            id,
            level: u.level,
            name: u.name,
            feedback
        });
        return true;
    }

    // ─── EXPONENTIAL FORMULAS ──────────────────────────────────

    /**
     * CPU: Execution time multiplier (lower = faster)
     * Level 0: 1.0x, Level 5: 0.33x, Level 10: 0.11x
     */
    getExecutionTimeMultiplier() {
        const level = this.upgrades.cpu.level;
        if (level === 0) return 1.0;
        return Math.max(0.1, Math.pow(0.8, level));
    }

    /**
     * RAM: Fail chance reduction (0.0 = no reduction, 0.8 = 80% reduction)
     * Level 0: 0, Level 5: 0.56, Level 10: 0.80
     */
    getFailChanceReduction() {
        const level = this.upgrades.ram.level;
        if (level === 0) return 0;
        return 1 - Math.pow(0.85, level);
    }

    /**
     * Network: Scan host discovery fraction
     * Level 0: 40%, Level 5: 70%, Level 10: 100%
     */
    getNetworkScanRange() {
        const level = this.upgrades.network.level;
        return Math.min(1.0, 0.4 + level * 0.06);
    }

    /**
     * Proxy + Firewall: Combined heat gain multiplier (lower = less heat)
     * Both at 0: 1.0x, Proxy 5 + FW 5: ~0.26x, Both 10: ~0.07x
     */
    getHeatMultiplier() {
        const proxyLevel = this.upgrades.proxy.level;
        const fwLevel = this.upgrades.firewall.level;
        const proxyReduction = Math.pow(0.88, proxyLevel);
        const fwReduction = Math.pow(0.92, fwLevel);
        return Math.max(0.05, proxyReduction * fwReduction);
    }

    /**
     * GPU: Crack speed multiplier (higher = faster)
     * Level 0: 1.0x, Level 4: 2.4x, Level 8: 5.2x
     */
    getCrackSpeedMultiplier() {
        const level = this.upgrades.gpu.level;
        if (level === 0) return 1.0;
        return 1.0 + Math.pow(level, 1.3) * 0.4;
    }

    /**
     * SSD: File operation speed multiplier
     * Level 0: 1.0x, Level 5: 0.45x, Level 10: 0.2x
     */
    getFileOpsMultiplier() {
        const level = this.upgrades.ssd.level;
        if (level === 0) return 1.0;
        return Math.max(0.15, Math.pow(0.82, level));
    }

    /**
     * Backward compatible speed bonus (0.0 – 0.9)
     * Wraps new exponential system for any old callers
     */
    getSpeedBonus() {
        return 1.0 - this.getExecutionTimeMultiplier();
    }

    /**
     * Risk reduction from firewall (0 – 50)
     */
    getRiskReduction() {
        return Math.min(50, Math.floor(this.upgrades.firewall.level * 5));
    }

    /**
     * Encryption protection: % of credits saved during raid
     */
    getEncryptionProtection() {
        return Math.min(0.9, this.upgrades.encryption.level * 0.18);
    }

    /**
     * IDS: Early warning level (0-5), affects threat detection delay
     */
    getIDSLevel() {
        return this.upgrades.ids.level;
    }

    /**
     * Reward multiplier from proxy level
     */
    getRewardMultiplier() {
        return 1.0 + this.upgrades.proxy.level * 0.15;
    }

    /**
     * GPU crack bonus (backward compat)
     */
    getCrackBonus() {
        return 1.0 - (1.0 / this.getCrackSpeedMultiplier());
    }

    /**
     * Passive income per minute from botnet
     */
    getBotnetIncome(implantedTargets) {
        if (this.upgrades.botnet.level === 0) return 0;
        return implantedTargets * 5 * this.upgrades.botnet.level;
    }

    // ─── DIFFICULTY THRESHOLDS ────────────────────────────────

    /**
     * Check if player meets thresholds for quest difficulty.
     * Returns {met, penalties, label}
     */
    checkDifficultyThreshold(difficulty) {
        const thresh = this.difficultyThresholds[difficulty];
        if (!thresh) return { met: true, penalties: [], label: 'Unknown' };

        const penalties = [];
        const cpuLevel = this.upgrades.cpu.level;
        const ramLevel = this.upgrades.ram.level;
        const netLevel = this.upgrades.network.level;

        if (cpuLevel < thresh.cpu) {
            const deficit = thresh.cpu - cpuLevel;
            const timePenalty = Math.pow(2, deficit);
            penalties.push({
                type: 'cpu',
                message: `CPU Level ${cpuLevel}/${thresh.cpu} → +${Math.round((timePenalty - 1) * 100)}% execution time`,
                multiplier: timePenalty
            });
        }

        if (ramLevel < thresh.ram) {
            const deficit = thresh.ram - ramLevel;
            const failChance = Math.min(0.7, deficit * 0.15);
            penalties.push({
                type: 'ram',
                message: `RAM Level ${ramLevel}/${thresh.ram} → ${Math.round(failChance * 100)}% fail chance`,
                extraFailChance: failChance
            });
        }

        if (netLevel < thresh.network) {
            const deficit = thresh.network - netLevel;
            const scanPenalty = Math.max(0.2, 1.0 - deficit * 0.2);
            penalties.push({
                type: 'network',
                message: `Network Level ${netLevel}/${thresh.network} → Only ${Math.round(scanPenalty * 100)}% hosts visible`,
                scanMultiplier: scanPenalty
            });
        }

        return {
            met: penalties.length === 0,
            penalties,
            label: thresh.label
        };
    }

    /**
     * Get readable feedback text comparing old → new level
     */
    _getUpgradeFeedback(id, oldLevel, newLevel) {
        switch (id) {
            case 'cpu': {
                const oldMult = oldLevel === 0 ? 1.0 : Math.pow(0.8, oldLevel);
                const newMult = Math.pow(0.8, newLevel);
                return `⚡ Execution time: ${Math.round(oldMult * 100)}% → ${Math.round(newMult * 100)}% (${Math.round((oldMult - newMult) * 100)}% faster)`;
            }
            case 'ram': {
                const oldRed = oldLevel === 0 ? 0 : (1 - Math.pow(0.85, oldLevel));
                const newRed = 1 - Math.pow(0.85, newLevel);
                return `🧠 Fail reduction: ${Math.round(oldRed * 100)}% → ${Math.round(newRed * 100)}%`;
            }
            case 'network': {
                const oldRange = Math.min(1.0, 0.4 + oldLevel * 0.06);
                const newRange = Math.min(1.0, 0.4 + newLevel * 0.06);
                return `📡 Scan range: ${Math.round(oldRange * 100)}% → ${Math.round(newRange * 100)}% hosts discovered`;
            }
            case 'proxy':
            case 'firewall': {
                const oldHeat = this._calcHeatMult(
                    id === 'proxy' ? oldLevel : this.upgrades.proxy.level,
                    id === 'firewall' ? oldLevel : this.upgrades.firewall.level
                );
                const newHeat = this.getHeatMultiplier();
                return `🔥 Heat gain: ${Math.round(oldHeat * 100)}% → ${Math.round(newHeat * 100)}% (${Math.round((oldHeat - newHeat) * 100)}% less heat)`;
            }
            case 'gpu': {
                const oldSpd = oldLevel === 0 ? 1.0 : 1.0 + Math.pow(oldLevel, 1.3) * 0.4;
                const newSpd = 1.0 + Math.pow(newLevel, 1.3) * 0.4;
                return `🎮 Crack speed: ${oldSpd.toFixed(1)}x → ${newSpd.toFixed(1)}x`;
            }
            case 'ssd': {
                const oldMult = oldLevel === 0 ? 1.0 : Math.pow(0.82, oldLevel);
                const newMult = Math.pow(0.82, newLevel);
                return `💾 File ops: ${Math.round(oldMult * 100)}% → ${Math.round(newMult * 100)}% time`;
            }
            default:
                return `Upgraded ${this.upgrades[id]?.name || id} to Level ${newLevel}`;
        }
    }

    _calcHeatMult(proxyLevel, fwLevel) {
        return Math.max(0.05, Math.pow(0.88, proxyLevel) * Math.pow(0.92, fwLevel));
    }

    /**
     * Get upgrades by category
     */
    getUpgradesByCategory(category) {
        return Object.entries(this.upgrades)
            .filter(([, u]) => u.category === category)
            .map(([id, u]) => ({ id, ...u }));
    }

    getAllUpgradeIds() {
        return Object.keys(this.upgrades);
    }

    serialize() {
        const data = {};
        for (const [id, u] of Object.entries(this.upgrades)) {
            data[id] = u.level;
        }
        return data;
    }

    deserialize(data) {
        if (data) {
            for (const [id, level] of Object.entries(data)) {
                if (this.upgrades[id] && typeof level === 'number') {
                    this.upgrades[id].level = Math.max(0, Math.min(level, this.upgrades[id].maxLevel));
                }
            }
        }
    }
}
