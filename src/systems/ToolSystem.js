/**
 * ToolSystem – manages purchasable OS / hacking tools
 */
export default class ToolSystem {
    constructor(emitter) {
        this.emitter = emitter;

        this.tools = {
            nmap: {
                name: 'Nmap Scanner',
                description: 'Network scanner – discover hosts & open ports',
                icon: '🔍',
                installed: true,  // FREE starter tool
                version: 1,
                maxVersion: 5,
                baseCost: 0,
                upgradeCost: 150,
                costMultiplier: 1.6,
                unlockLevel: 1,
                command: 'nmap'
            },
            hydra: {
                name: 'Hydra Bruteforcer',
                description: 'Online password cracker – brute-force logins',
                icon: '🔓',
                installed: true,  // FREE starter tool
                version: 1,
                maxVersion: 5,
                baseCost: 0,
                upgradeCost: 200,
                costMultiplier: 1.7,
                unlockLevel: 1,
                command: 'bruteforce'
            },
            john: {
                name: 'John the Ripper',
                description: 'Offline hash cracker – crack password hashes',
                icon: '🔨',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 300,
                upgradeCost: 250,
                costMultiplier: 1.7,
                unlockLevel: 2,
                command: 'crack'
            },
            wireshark: {
                name: 'Wireshark',
                description: 'Packet sniffer – capture & analyze traffic',
                icon: '📡',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 250,
                upgradeCost: 200,
                costMultiplier: 1.6,
                unlockLevel: 1,
                command: 'sniff'
            },
            metasploit: {
                name: 'Metasploit Framework',
                description: 'Exploitation framework – deploy exploits',
                icon: '💀',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 500,
                upgradeCost: 400,
                costMultiplier: 1.8,
                unlockLevel: 3,
                command: 'exploit'
            },
            aircrack: {
                name: 'Aircrack-ng',
                description: 'WiFi security toolkit – crack WPA/WPA2',
                icon: '📶',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 350,
                upgradeCost: 300,
                costMultiplier: 1.7,
                unlockLevel: 2,
                command: 'wifi-crack'
            },
            sqlmap: {
                name: 'SQLMap',
                description: 'SQL injection tool – extract database data',
                icon: '🗄',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 400,
                upgradeCost: 350,
                costMultiplier: 1.8,
                unlockLevel: 2,
                command: 'sqlinject'
            },
            burpsuite: {
                name: 'Burp Suite',
                description: 'Web app security scanner – audit web targets',
                icon: '🌐',
                installed: false,
                version: 0,
                maxVersion: 5,
                baseCost: 600,
                upgradeCost: 450,
                costMultiplier: 1.9,
                unlockLevel: 4,
                command: 'webaudit'
            },
            tor: {
                name: 'Tor Router',
                description: 'Anonymity network – hide your identity',
                icon: '🧅',
                installed: false,
                version: 0,
                maxVersion: 3,
                baseCost: 150,
                upgradeCost: 200,
                costMultiplier: 1.5,
                unlockLevel: 1,
                command: 'anonymize'
            },
            vpn: {
                name: 'VPN Client',
                description: 'Encrypted tunnel – reduce heat & detection',
                icon: '🔒',
                installed: true,  // FREE starter tool
                version: 1,
                maxVersion: 5,
                baseCost: 0,
                upgradeCost: 120,
                costMultiplier: 1.5,
                unlockLevel: 1,
                command: 'vpn-connect'
            },
            rootkit: {
                name: 'Custom Rootkit',
                description: 'Persistent backdoor – earn passive income',
                icon: '🐛',
                installed: false,
                version: 0,
                maxVersion: 3,
                baseCost: 800,
                upgradeCost: 600,
                costMultiplier: 2.0,
                unlockLevel: 3,
                command: 'implant'
            },
            crypter: {
                name: 'File Crypter',
                description: 'Encrypt & obfuscate payloads',
                icon: '🔐',
                installed: false,
                version: 0,
                maxVersion: 3,
                baseCost: 450,
                upgradeCost: 350,
                costMultiplier: 1.8,
                unlockLevel: 5,
                command: 'encrypt'
            }
        };
    }

    hasTool(toolId) {
        const tool = this.tools[toolId];
        return tool && tool.installed;
    }

    hasToolForCommand(command) {
        for (const tool of Object.values(this.tools)) {
            if (tool.command === command && tool.installed) return true;
        }
        return false;
    }

    getToolForCommand(command) {
        for (const [id, tool] of Object.entries(this.tools)) {
            if (tool.command === command) return { id, ...tool };
        }
        return null;
    }

    getToolVersion(toolId) {
        const tool = this.tools[toolId];
        return tool ? tool.version : 0;
    }

    getInstallCost(toolId) {
        const tool = this.tools[toolId];
        if (!tool || tool.installed) return 0;
        return tool.baseCost;
    }

    getUpgradeCost(toolId) {
        const tool = this.tools[toolId];
        if (!tool || !tool.installed || tool.version >= tool.maxVersion) return Infinity;
        return Math.floor(tool.upgradeCost * Math.pow(tool.costMultiplier, tool.version - 1));
    }

    installTool(toolId, economySystem) {
        const tool = this.tools[toolId];
        if (!tool || tool.installed) return false;

        const cost = this.getInstallCost(toolId);
        if (!economySystem.spendCredits(cost)) return false;

        tool.installed = true;
        tool.version = 1;
        this.emitter.emit('tool-installed', { id: toolId, name: tool.name });
        return true;
    }

    uninstallTool(toolId, economySystem) {
        const tool = this.tools[toolId];
        if (!tool || !tool.installed) return 0;

        // Calculate sell value: 50% of (base cost + accumulated upgrade costs)
        let totalValue = tool.baseCost;
        // Approximation of upgrade value
        // Getting exact sunk cost is hard without history, so we'll approximate:
        // Value = Base + (UpgradeCost * (Version - 1))
        // Since upgrades get more expensive, this is a rough lower bound which is fine for a "pawn shop" feel.
        // Better: just refund 50% of *current level* upgrade cost + base.

        let sellPrice = Math.floor(tool.baseCost * 0.5);
        if (tool.version > 1) {
            sellPrice += Math.floor((tool.upgradeCost * (tool.version - 1)) * 0.5);
        }

        economySystem.earnCredits(sellPrice);
        tool.installed = false;
        tool.version = 0;

        this.emitter.emit('tool-uninstalled', { id: toolId, name: tool.name });
        return sellPrice;
    }

    upgradeTool(toolId, economySystem) {
        const tool = this.tools[toolId];
        if (!tool || !tool.installed || tool.version >= tool.maxVersion) return false;

        const cost = this.getUpgradeCost(toolId);
        if (!economySystem.spendCredits(cost)) return false;

        tool.version++;
        this.emitter.emit('tool-upgraded', { id: toolId, name: tool.name, version: tool.version });
        return true;
    }

    /**
     * Speed bonus from tool version (0.0 – 0.5)
     */
    getToolSpeedBonus(command) {
        for (const tool of Object.values(this.tools)) {
            if (tool.command === command && tool.installed) {
                return Math.min(0.5, (tool.version - 1) * 0.1);
            }
        }
        return 0;
    }

    /**
     * Success bonus from tool version (0 – 15%)
     */
    getToolSuccessBonus(command) {
        for (const tool of Object.values(this.tools)) {
            if (tool.command === command && tool.installed) {
                return (tool.version - 1) * 3;
            }
        }
        return 0;
    }

    getAllToolIds() {
        return Object.keys(this.tools);
    }

    getInstalledTools() {
        return Object.entries(this.tools)
            .filter(([, t]) => t.installed)
            .map(([id, t]) => ({ id, ...t }));
    }

    getAvailableTools(playerLevel) {
        return Object.entries(this.tools)
            .filter(([, t]) => !t.installed && t.unlockLevel <= playerLevel)
            .map(([id, t]) => ({ id, ...t }));
    }

    serialize() {
        const data = {};
        for (const [id, t] of Object.entries(this.tools)) {
            data[id] = { installed: t.installed, version: t.version };
        }
        return data;
    }

    deserialize(data) {
        if (data) {
            for (const [id, saved] of Object.entries(data)) {
                if (this.tools[id]) {
                    this.tools[id].installed = saved.installed;
                    this.tools[id].version = saved.version;
                }
            }
        }
    }
}
