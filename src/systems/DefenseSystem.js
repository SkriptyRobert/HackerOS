/**
 * DefenseSystem – generates threats that attack the player
 */
export default class DefenseSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.activeThreats = [];
        this.threatHistory = [];
        this.lastThreatTime = 0;
        this.threatCooldown = 60000; // Min 60s between threats
        this.checkInterval = 10000;  // Check every 10s

        this.threatTypes = [
            {
                id: 'script_kiddie',
                name: 'Script Kiddie Attack',
                icon: '👶',
                description: 'A script kiddie is probing your network!',
                triggerCondition: (rep, heat) => rep >= 10,
                probability: 0.15,
                creditLoss: () => 50 + Math.floor(Math.random() * 50),
                heatGain: 5,
                responseTime: 45000, // 45s to respond
                counterCommands: ['disconnect'],
                counterUpgrade: { id: 'firewall', minLevel: 2 },
                autoBlockMessage: 'Firewall Spoofer blocked the script kiddie automatically.',
                failMessage: 'Script kiddie stole credits from your wallet!'
            },
            {
                id: 'rival_hacker',
                name: 'Rival Hacker Intrusion',
                icon: '🎭',
                description: 'A rival hacker is attacking your system!',
                triggerCondition: (rep, heat) => rep >= 25,
                probability: 0.12,
                creditLoss: () => 100 + Math.floor(Math.random() * 100),
                heatGain: 15,
                responseTime: 35000,
                counterCommands: ['nmap', 'exploit'],
                counterUpgrade: { id: 'ids', minLevel: 1 },
                autoBlockMessage: 'IDS detected and blocked rival hacker automatically.',
                failMessage: 'Rival hacker compromised your data and stole credits!'
            },
            {
                id: 'isp_alert',
                name: 'ISP Investigation',
                icon: '📋',
                description: 'Your ISP is investigating suspicious traffic!',
                triggerCondition: (rep, heat) => heat >= 40,
                probability: 0.18,
                creditLoss: () => 0,
                heatGain: 20,
                responseTime: 30000,
                counterCommands: ['vpn-connect'],
                counterUpgrade: null,
                autoBlockMessage: null,
                failMessage: 'ISP flagged your account! Heat increased significantly.'
            },
            {
                id: 'fbi_probe',
                name: 'FBI Cyber Division Probe',
                icon: '🕵',
                description: '⚠ FBI Cyber Division is scanning your network!',
                triggerCondition: (rep, heat) => heat >= 60,
                probability: 0.15,
                creditLoss: () => 200 + Math.floor(Math.random() * 100),
                heatGain: 30,
                responseTime: 25000,
                counterCommands: ['anonymize', 'vpn-connect'],
                counterUpgrade: { id: 'encryption', minLevel: 2 },
                autoBlockMessage: 'Disk Encryption prevented data seizure.',
                failMessage: 'FBI froze some of your accounts and seized data!'
            },
            {
                id: 'swat_raid',
                name: '🚨 SWAT RAID 🚨',
                icon: '🚔',
                description: '🚨 SWAT TEAM IS BREACHING YOUR LOCATION! 🚨',
                triggerCondition: (rep, heat) => heat >= 90,
                probability: 0.25,
                creditLoss: () => 0, // Handled specially – 50% of all credits
                heatGain: 0,         // Resets heat entirely
                responseTime: 10000, // Resolve on the next threat tick; this threat has no counter-command
                counterCommands: [],
                counterUpgrade: null,
                autoBlockMessage: null,
                failMessage: 'SWAT raid! Half your credits seized. All heat evidence confiscated.'
            },
            {
                id: 'ddos_attack',
                name: 'DDoS Attack',
                icon: '🌊',
                description: 'Your system is under DDoS attack! Terminal slowed!',
                triggerCondition: (rep, heat) => rep >= 35,
                probability: 0.10,
                creditLoss: () => 0,
                heatGain: 5,
                responseTime: 30000,
                counterCommands: ['disconnect'],
                counterUpgrade: { id: 'network', minLevel: 5 },
                autoBlockMessage: 'Network Booster mitigated DDoS automatically.',
                failMessage: 'DDoS attack slowed your operations! Terminal lag for 30 seconds.'
            }
        ];
    }

    /**
     * Check if a threat should trigger based on current state.
     * Called periodically (e.g., every 10s) or after mission completion.
     */
    checkForThreats(reputation, heat, upgradeSystem) {
        const now = Date.now();
        if (now - this.lastThreatTime < this.threatCooldown) return null;
        if (this.activeThreats.length > 0) return null;

        for (const threatType of this.threatTypes) {
            if (!threatType.triggerCondition(reputation, heat)) continue;
            if (Math.random() > threatType.probability) continue;

            // Check if upgrade auto-blocks it
            if (threatType.counterUpgrade && upgradeSystem) {
                const upgrade = upgradeSystem.getUpgrade(threatType.counterUpgrade.id);
                if (upgrade && upgrade.level >= threatType.counterUpgrade.minLevel) {
                    this.lastThreatTime = now;
                    this.emitter.emit('threat-auto-blocked', {
                        threat: threatType,
                        message: threatType.autoBlockMessage
                    });
                    return { type: 'auto-blocked', threat: threatType };
                }
            }

            // Activate threat
            const threat = {
                ...threatType,
                startTime: now,
                deadline: threatType.responseTime > 0 ? now + threatType.responseTime : 0,
                defended: false,
                counterProgress: 0,
                requiredCounterSteps: threatType.counterCommands.length
            };

            this.activeThreats.push(threat);
            this.lastThreatTime = now;

            this.emitter.emit('threat-detected', threat);
            return { type: 'active', threat };
        }

        return null;
    }

    /**
     * Attempt to counter an active threat with a terminal command.
     */
    counterThreat(command) {
        if (this.activeThreats.length === 0) return null;

        const threat = this.activeThreats[0];
        if (threat.counterCommands.length === 0) return null;

        const nextRequired = threat.counterCommands[threat.counterProgress];
        if (command === nextRequired) {
            threat.counterProgress++;

            if (threat.counterProgress >= threat.requiredCounterSteps) {
                // Fully countered!
                threat.defended = true;
                this.activeThreats.shift();
                this.emitter.emit('threat-countered', threat);
                return { success: true, message: `Threat countered: ${threat.name}` };
            }

            const nextCmd = threat.counterCommands[threat.counterProgress];
            return {
                success: false,
                partial: true,
                message: `Defense step ${threat.counterProgress}/${threat.requiredCounterSteps} complete. Next: ${nextCmd}`
            };
        }

        return { success: false, partial: false, message: `Wrong counter-command. Need: ${nextRequired}` };
    }

    /**
     * Check if any active threats have expired (deadline passed).
     */
    checkExpiredThreats(economySystem, reputationSystem) {
        const now = Date.now();
        const expired = [];

        this.activeThreats = this.activeThreats.filter(threat => {
            if (threat.deadline > 0 && now >= threat.deadline && !threat.defended) {
                expired.push(threat);
                return false;
            }
            return true;
        });

        for (const threat of expired) {
            this._applyThreatDamage(threat, economySystem, reputationSystem);
        }

        return expired;
    }

    _applyThreatDamage(threat, economySystem, reputationSystem) {
        if (threat.id === 'swat_raid') {
            // Special: lose 50% of credits
            const halfCredits = Math.floor(economySystem.getCredits() / 2);
            economySystem.spendCredits(halfCredits);
            reputationSystem.heat = 10; // Reset heat to 10
            reputationSystem.reputation = Math.max(0, reputationSystem.reputation - 30);
            this.emitter.emit('heat-changed', reputationSystem.heat);
            this.emitter.emit('reputation-changed', reputationSystem.reputation);
        } else {
            const loss = threat.creditLoss();
            if (loss > 0) economySystem.spendCredits(Math.min(loss, economySystem.getCredits()));
            if (threat.heatGain > 0) reputationSystem.addHeat(threat.heatGain);
        }

        this.threatHistory.push({
            id: threat.id,
            name: threat.name,
            time: Date.now(),
            defended: false
        });

        this.emitter.emit('threat-damage', {
            threat,
            message: threat.failMessage
        });
    }

    hasActiveThreat() {
        return this.activeThreats.length > 0;
    }

    getActiveThreat() {
        return this.activeThreats.length > 0 ? this.activeThreats[0] : null;
    }

    getRemainingTime() {
        if (this.activeThreats.length === 0) return 0;
        const threat = this.activeThreats[0];
        if (threat.deadline === 0) return 0;
        return Math.max(0, threat.deadline - Date.now());
    }

    serialize() {
        return {
            threatHistory: this.threatHistory,
            lastThreatTime: this.lastThreatTime
        };
    }

    deserialize(data) {
        if (data) {
            this.threatHistory = data.threatHistory || [];
            this.lastThreatTime = data.lastThreatTime || 0;
        }
    }
}
