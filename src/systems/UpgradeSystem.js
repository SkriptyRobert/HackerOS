/**
 * UpgradeSystem v2 – 10 upgrades across 3 categories
 */
export default class UpgradeSystem {
    constructor(emitter) {
        this.emitter = emitter;

        this.upgrades = {
            // ─── HARDWARE ───
            cpu: {
                name: 'CPU Upgrade',
                description: 'i3 → i5 → i7 → i9 → Xeon',
                icon: '⚙',
                category: 'hardware',
                level: 0,
                maxLevel: 10,
                baseCost: 100,
                costMultiplier: 1.8,
                effect: 'speed'
            },
            ram: {
                name: 'RAM Upgrade',
                description: '4GB → 8GB → 16GB → 32GB → 64GB',
                icon: '📊',
                category: 'hardware',
                level: 0,
                maxLevel: 10,
                baseCost: 80,
                costMultiplier: 1.7,
                effect: 'speed'
            },
            ssd: {
                name: 'SSD Storage',
                description: 'Faster file operations and downloads',
                icon: '💾',
                category: 'hardware',
                level: 0,
                maxLevel: 10,
                baseCost: 120,
                costMultiplier: 1.6,
                effect: 'speed'
            },
            gpu: {
                name: 'GPU (Hash Cracker)',
                description: 'Accelerates password cracking 2×',
                icon: '🎮',
                category: 'hardware',
                level: 0,
                maxLevel: 8,
                baseCost: 250,
                costMultiplier: 2.0,
                effect: 'crack'
            },
            network: {
                name: 'Network Card',
                description: 'Faster data transfer speeds',
                icon: '📡',
                category: 'hardware',
                level: 0,
                maxLevel: 10,
                baseCost: 120,
                costMultiplier: 1.9,
                effect: 'speed'
            },
            // ─── SECURITY ───
            firewall: {
                name: 'Firewall Spoofer',
                description: 'Auto-block script kiddies, reduce risk',
                icon: '🛡',
                category: 'security',
                level: 0,
                maxLevel: 10,
                baseCost: 150,
                costMultiplier: 2.0,
                effect: 'risk'
            },
            proxy: {
                name: 'Proxy Chain',
                description: 'Increases anonymity & rewards',
                icon: '🔗',
                category: 'security',
                level: 0,
                maxLevel: 10,
                baseCost: 200,
                costMultiplier: 2.1,
                effect: 'reward'
            },
            encryption: {
                name: 'Disk Encryption',
                description: 'Protects credits during FBI raids',
                icon: '🔐',
                category: 'security',
                level: 0,
                maxLevel: 5,
                baseCost: 300,
                costMultiplier: 2.2,
                effect: 'defense'
            },
            ids: {
                name: 'IDS Detector',
                description: 'Early warning on incoming threats',
                icon: '🔔',
                category: 'security',
                level: 0,
                maxLevel: 5,
                baseCost: 350,
                costMultiplier: 2.0,
                effect: 'defense'
            },
            // ─── PASSIVE ───
            botnet: {
                name: 'Botnet Controller',
                description: '+5 credits/min per implanted target',
                icon: '🤖',
                category: 'passive',
                level: 0,
                maxLevel: 5,
                baseCost: 500,
                costMultiplier: 2.5,
                effect: 'income'
            }
        };
    }

    getUpgrade(id) {
        return this.upgrades[id];
    }

    getUpgradeCost(id) {
        const u = this.upgrades[id];
        if (!u) return Infinity;
        return Math.floor(u.baseCost * Math.pow(u.costMultiplier, u.level));
    }

    purchaseUpgrade(id, economySystem) {
        const u = this.upgrades[id];
        if (!u || u.level >= u.maxLevel) return false;

        const cost = this.getUpgradeCost(id);
        if (!economySystem.spendCredits(cost)) return false;

        u.level++;
        this.emitter.emit('upgrade-purchased', { id, level: u.level, name: u.name });
        return true;
    }

    /**
     * Speed bonus: 0.0 – 0.7 range
     */
    getSpeedBonus() {
        const cpuBonus = this.upgrades.cpu.level * 0.03;
        const ramBonus = this.upgrades.ram.level * 0.02;
        const ssdBonus = this.upgrades.ssd.level * 0.015;
        const netBonus = this.upgrades.network.level * 0.02;
        return Math.min(0.7, cpuBonus + ramBonus + ssdBonus + netBonus);
    }

    /**
     * Risk reduction: 0 – 30 range
     */
    getRiskReduction() {
        return this.upgrades.firewall.level * 3;
    }

    /**
     * Reward multiplier: 1.0 – 3.0 range
     */
    getRewardMultiplier() {
        return 1.0 + this.upgrades.proxy.level * 0.2;
    }

    /**
     * Crack speed bonus from GPU
     */
    getCrackBonus() {
        return this.upgrades.gpu.level * 0.1;
    }

    /**
     * Passive income per minute from botnet
     */
    getBotnetIncome(implantedTargets) {
        if (this.upgrades.botnet.level === 0) return 0;
        return implantedTargets * 5 * this.upgrades.botnet.level;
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
                if (this.upgrades[id]) {
                    this.upgrades[id].level = level;
                }
            }
        }
    }
}
