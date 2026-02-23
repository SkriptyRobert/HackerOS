/**
 * SystemCommands – Handles system-level terminal commands (help, status, etc.)
 * Separated from TerminalCommands to adhere to the 400 LOC rule.
 */
export default class SystemCommands {
    /**
     * @param {Phaser.Scene} scene - Parent scene
     * @param {TerminalUI} ui - UI handler
     * @param {Object} systems - Game systems
     */
    constructor(scene, ui, systems) {
        this.scene = scene;
        this.ui = ui;
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.toolSystem = systems.tools;
        this.questTracker = systems.questTracker;
        this.upgradeSystem = systems.upgrades;
    }

    help() {
        this.ui.addLine('┌── HACKING COMMANDS ────────────────┐', '#00aa00');
        this.ui.addLine('│ nmap, bruteforce, crack, sniff,    │', '#00aa00');
        this.ui.addLine('│ exploit, wifi-crack, sqlinject,    │', '#00aa00');
        this.ui.addLine('│ webaudit, download, upload,        │', '#00aa00');
        this.ui.addLine('│ implant, encrypt                   │', '#00aa00');
        this.ui.addLine('├── NETWORK INVESTIGATION ───────────┤', '#00ccff');
        this.ui.addLine('│ scan, connect, lookup, whois,      │', '#00ccff');
        this.ui.addLine('│ attack, anonymize, vpn-connect,    │', '#00ccff');
        this.ui.addLine('│ portscan (alias for nmap)          │', '#00ccff');
        this.ui.addLine('├── SYSTEM ─────────────────────────-┤', '#888888');
        this.ui.addLine('│ status, stats quest, tools, help,  │', '#888888');
        this.ui.addLine('│ clear, back, approach <mode>       │', '#888888');
        this.ui.addLine('│ Modes: aggressive/stealth/balanced │', '#888888');
        this.ui.addLine('└───────────────────────────────────-┘', '#00aa00');
    }

    status() {
        if (!this.questTracker.hasActiveQuest()) {
            this.ui.addLine('[i] No active quest.', '#888888');
            return;
        }
        const lines = this.questTracker.getStatusText().split('\n');
        lines.forEach(line => this.ui.addLine(line, '#00ff00'));
    }

    tools() {
        const installed = this.toolSystem.getInstalledTools();
        this.ui.addLine('INSTALLED TOOLS:', '#00aa00');
        installed.forEach(t => this.ui.addLine(`- ${t.name} (${t.command})`, '#00ff00'));
    }

    clear() {
        this.ui.clear();
    }

    back() {
        this.scene._goBack();
    }

    abandon() {
        if (!this.questTracker.hasActiveQuest()) return;
        this.questTracker.abandonQuest();
        this.ui.addLine('[!] Quest abandoned.', '#ff4444');
        this.reputation.addHeat(5);
        this.scene._autoSave();
    }

    stats(subcommand) {
        if (subcommand === 'quest') {
            this._statsQuest();
        } else if (subcommand === 'history') {
            this._statsHistory();
        } else {
            this.status();
        }
    }

    _statsQuest() {
        if (!this.questTracker.hasActiveQuest()) {
            this.ui.addLine('[i] No active quest. Accept one from Missions.', '#888888');
            return;
        }
        const text = this.questTracker.getDetailedStatusText();
        const lines = text.split('\n');
        lines.forEach(line => this.ui.addLine(line, '#00ccff'));
    }

    _statsHistory() {
        const completedIds = this.questTracker.getCompletedQuests();
        if (completedIds.length === 0) {
            this.ui.addLine('[i] No completed quests yet.', '#888888');
            return;
        }

        this.ui.addLine(`═══ COMPLETED CONTRACTS (${completedIds.length}) ═══`, '#00aa00');
        const defs = this.questTracker.getQuestDefinitions();

        // Reverse to show newest first
        [...completedIds].reverse().forEach(id => {
            const q = defs.find(d => d.id === id);
            if (q) {
                this.ui.addLine(`[✓] ${q.name} (+${q.reward} cr)`, '#00ff00');
            } else {
                this.ui.addLine(`[✓] ${id}`, '#00ff00');
            }
        });
        this.ui.addLine('═══════════════════════════════════', '#00aa00');
    }

    setApproach(mode) {
        const perf = this.scene.registry?.get('systems')?.performanceTracker;
        if (!perf) {
            this.ui.addLine('[!] Performance tracking not available.', '#ff4444');
            return;
        }
        if (!['aggressive', 'stealth', 'balanced'].includes(mode)) {
            this.ui.addLine('[USAGE] approach <aggressive|stealth|balanced>', '#ff8800');
            this.ui.addLine('  aggressive → +50% reward, +100% heat, +30% fail', '#ff8800');
            this.ui.addLine('  stealth    → -20% reward, -60% heat, -30% fail', '#ff8800');
            this.ui.addLine('  balanced   → default multipliers', '#ff8800');
            return;
        }
        perf.setApproach(mode);
        const info = perf.getApproachMultipliers();
        this.ui.addLine(`[APPROACH] ${info.label}`, '#00ffcc');
        this.ui.addLine(`  Reward: ${info.rewardMult}x | Heat: ${info.heatMult}x | Fail: ${info.failMult}x`, '#00ccff');
    }

    crash() {
        try {
            const raw = localStorage.getItem('hackeros_crashes');
            if (!raw) {
                this.ui.addLine('[SYSTEM] No crash logs found.', '#00ff00');
                return;
            }
            const logs = JSON.parse(raw);
            if (logs.length === 0) {
                this.ui.addLine('[SYSTEM] No crash logs found.', '#00ff00');
                return;
            }

            this.ui.addLine('═══ CRASH REPORT ═══', '#ff0000');
            logs.forEach((log, i) => {
                this.ui.addLine(`[${i + 1}] ${log.timestamp}`, '#ff8800');
                this.ui.addLine(`    Msg: ${log.msg}`, '#ffcc00');
                this.ui.addLine(`    Err: ${log.error ? log.error.substring(0, 50) + '...' : 'N/A'}`, '#888888');
            });
            this.ui.addLine('════════════════════', '#ff0000');
        } catch (e) {
            this.ui.addLine(`[ERROR] Failed to read logs: ${e.message}`, '#ff4444');
        }
    }
}
