/**
 * UpgradeData – Static definitions for upgrades and difficulty thresholds.
 * Separated to keep UpgradeSystem.js clean and under 400 LOC.
 */
export const UPGRADE_DEFINITIONS = {
    // ─── HARDWARE ───
    cpu: {
        name: 'CPU Upgrade',
        description: 'Exponentially reduces command execution time',
        icon: '⚙',
        category: 'hardware',
        level: 0,
        maxLevel: 10,
        baseCost: 150,
        costMultiplier: 2.2,
        effect: 'execution'
    },
    ram: {
        name: 'RAM Upgrade',
        description: 'Reduces fail chance on complex operations',
        icon: '📊',
        category: 'hardware',
        level: 0,
        maxLevel: 10,
        baseCost: 120,
        costMultiplier: 2.0,
        effect: 'reliability'
    },
    ssd: {
        name: 'SSD Storage',
        description: 'Faster file operations and data exfiltration',
        icon: '💾',
        category: 'hardware',
        level: 0,
        maxLevel: 10,
        baseCost: 100,
        costMultiplier: 1.8,
        effect: 'fileops'
    },
    gpu: {
        name: 'GPU (Hash Cracker)',
        description: 'Massively accelerates password cracking',
        icon: '🎮',
        category: 'hardware',
        level: 0,
        maxLevel: 8,
        baseCost: 300,
        costMultiplier: 2.5,
        effect: 'crack'
    },
    network: {
        name: 'Network Card',
        description: 'Increases subnet scan range and discovery',
        icon: '📡',
        category: 'hardware',
        level: 0,
        maxLevel: 10,
        baseCost: 180,
        costMultiplier: 2.1,
        effect: 'scan'
    },
    // ─── SECURITY ───
    firewall: {
        name: 'Firewall Spoofer',
        description: 'Dramatically reduces heat gain from actions',
        icon: '🛡',
        category: 'security',
        level: 0,
        maxLevel: 10,
        baseCost: 200,
        costMultiplier: 2.3,
        effect: 'heat'
    },
    proxy: {
        name: 'Proxy Chain',
        description: 'Dramatically reduces heat, boosts stealth',
        icon: '🔗',
        category: 'security',
        level: 0,
        maxLevel: 10,
        baseCost: 250,
        costMultiplier: 2.4,
        effect: 'heat'
    },
    encryption: {
        name: 'Disk Encryption',
        description: 'Protects credits during FBI raids',
        icon: '🔐',
        category: 'security',
        level: 0,
        maxLevel: 5,
        baseCost: 400,
        costMultiplier: 2.5,
        effect: 'defense'
    },
    ids: {
        name: 'IDS Detector',
        description: 'Early warning on incoming threats',
        icon: '🔔',
        category: 'security',
        level: 0,
        maxLevel: 5,
        baseCost: 450,
        costMultiplier: 2.3,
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
        baseCost: 600,
        costMultiplier: 3.0,
        effect: 'income'
    }
};

export const DIFFICULTY_THRESHOLDS = {
    1: { cpu: 0, ram: 0, network: 0, label: 'Easy' },
    2: { cpu: 2, ram: 1, network: 1, label: 'Medium' },
    3: { cpu: 4, ram: 3, network: 2, label: 'Hard' },
    4: { cpu: 6, ram: 5, network: 4, label: 'Expert' },
    5: { cpu: 8, ram: 7, network: 6, label: 'Military' },
    6: { cpu: 9, ram: 8, network: 7, label: 'Government' },
    7: { cpu: 10, ram: 9, network: 8, label: 'Top Secret' },
    8: { cpu: 10, ram: 10, network: 10, label: 'Legendary' }
};
