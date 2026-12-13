import NetworkCommands from './NetworkCommands.js';
import SystemCommands from './SystemCommands.js';
import ShellCommands from './ShellCommands.js';

/**
 * TerminalCommands - Handles execution of hacking and system commands.
 */
export default class TerminalCommands {
    /**
     * @param {Phaser.Scene} scene - Parent scene
     * @param {TerminalUI} ui - UI handler
     * @param {Object} systems - Game systems (economy, tools, etc.)
     */
    constructor(scene, ui, systems) {
        this.scene = scene;
        this.ui = ui;
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.toolSystem = systems.tools;
        this.questTracker = systems.questTracker;
        this.upgradeSystem = systems.upgrades;
        this.defenseSystem = systems.defense;
        this.networkSim = systems.networkSim;

        this.netCmds = new NetworkCommands(scene, ui, systems);
        this.sysCmds = new SystemCommands(scene, ui, systems);
        this.shellCmds = new ShellCommands(scene, ui, systems);
        this.loot = systems.loot;
    }

    execute(cmdString) {
        if (!cmdString) return;
        this.ui.addLine(`> ${cmdString}`, '#00cc00');

        const parts = cmdString.split(' ');
        const command = parts[0].toLowerCase();
        const args = parts.slice(1).join(' ');

        if (this.defenseSystem.hasActiveThreat()) {
            const counterResult = this.defenseSystem.counterThreat(command);
            if (counterResult) {
                if (counterResult.success) {
                    this.ui.addLine(`[DEFENSE] \u2713 ${counterResult.message}`, '#00ff00');
                    this.scene._autoSave();
                    return;
                } else if (counterResult.partial) {
                    this.ui.addLine(`[DEFENSE] ${counterResult.message}`, '#ffff00');
                    return;
                }
            }
        }

        const aliases = {
            'portscan': 'nmap', 'sqlinject': 'sqlInject', 'wifi-crack': 'wifiCrack',
            'vpn-connect': 'vpnConnect', 'webaudit': 'webAudit',
        };

        const resolved = aliases[command] || command;

        // Dispatch
        if (['scan', 'connect', 'lookup', 'whois', 'attack', 'disconnect'].includes(resolved)) {
            this.netCmds[resolved](args);
        } else if (['ls', 'cat', 'hashdump', 'searchsploit', 'netmap', 'loot', 'probe'].includes(resolved)) {
            this.shellCmds[resolved](args);
        } else if (['help', 'status', 'tools', 'clear', 'back', 'abandon', 'stats', 'setApproach', 'crash'].includes(resolved)) {
            this.sysCmds[resolved === 'setApproach' ? 'setApproach' : resolved](args);
        } else if (this[resolved]) {
            this[resolved](args);
        } else if (command === 'approach') {
            this.sysCmds.setApproach(args);
        } else {
            this.ui.addLine(`Command not found: ${command}`, '#ff4444');
        }
    }

    // ─── HACKING COMMANDS ────────────────────────────────────

    nmap(args) {
        if (!this._checkTool('nmap')) return;
        if (!args) { this.ui.addLine('[USAGE] nmap <target-ip>', '#ff8800'); return; }
        if (this.networkSim?.activeNetwork) return this.netCmds.nmapDetective(args);

        this._executeTool({
            label: `Starting Nmap scan on ${args}`,
            duration: 4000,
            onComplete: () => {
                const ports = [{ port: '80', service: 'http' }, { port: '443', service: 'https' }];
                this.ui.addLine(`[+] Host is up. PORT STATE SERVICE`, '#00ff00');
                ports.forEach(p => this.ui.addLine(`[+] ${p.port}/tcp open ${p.service}`, '#00ff00'));
                this._validateQuest('nmap', args);
            },
            heat: 1
        });
    }

    bruteforce(args) { this._runHackingTask('bruteforce', args, 8000, 15, 5); }
    crack(args) {
        const hash = args?.trim();
        if (!hash) { this.ui.addLine('[USAGE] crack <hash>', '#ff8800'); return; }
        const crackMult = 1 / this.upgradeSystem.getCrackSpeedMultiplier();
        this._executeTool({
            label: `John the Ripper – cracking hash ${hash}`,
            duration: 10000,
            multiplier: crackMult,
            onComplete: () => {
                this.ui.addLine(`[+] Hash cracked: ${hash}:password123`, '#00ff00');
                this._validateQuest('crack', hash);
            },
            heat: 4
        });
    }
    sniff() { this._runHackingTask('sniff', '', 6000, 0, 3, 'Wireshark – capturing packets'); }
    exploit(args) { this._runHackingTask('exploit', args, 10000, 0, 8, 'Metasploit – targeting'); }
    wifiCrack(args) { this._runHackingTask('wifi-crack', args, 9000, 0, 5, 'Aircrack-ng – cracking'); }
    sqlInject(args) { this._runHackingTask('sqlinject', args, 8000, 0, 6, 'SQLMap – testing'); }
    webAudit(args) { this._runHackingTask('webaudit', args, 7000, 0, 4, 'Burp Suite – scanning'); }

    download(args) {
        if (!args) { this.ui.addLine('[USAGE] download <file>', '#ff8800'); return; }
        this._executeTool({
            label: `Downloading ${args}`,
            duration: 5000,
            multiplier: this.upgradeSystem.getFileOpsMultiplier(),
            onComplete: () => {
                this.ui.addLine(`[+] Download complete. Saved to /loot/`, '#00ff00');
                const file = this.networkSim?.findFile(args);
                if (file && file.loot && this.loot) {
                    const host = this.networkSim.connectedHost;
                    const item = this.loot.addItem({
                        ...file.loot,
                        name: file.loot.name || file.name,
                        source: host ? host.hostname : 'exfil'
                    });
                    this.ui.addLine(`[+] Stashed ${item.name} (${item.value} cr on market)`, '#ffcc00');
                } else if (this.loot) {
                    this.loot.addItem({
                        name: args,
                        type: 'data',
                        value: 25,
                        source: this.networkSim?.connectedHost?.hostname || 'unknown'
                    });
                    this.ui.addLine('[+] Generic dump indexed in stash.', '#ffcc00');
                }
                this._validateQuest('download', args);
            },
            heat: 2
        });
    }

    upload(args) {
        if (!args) { this.ui.addLine('[USAGE] upload <file>', '#ff8800'); return; }
        this._executeTool({
            label: `Uploading ${args}`,
            duration: 4000,
            multiplier: this.upgradeSystem.getFileOpsMultiplier(),
            onComplete: () => {
                this.ui.addLine(`[+] Upload complete.`, '#00ff00');
                this._validateQuest('upload', args);
            },
            heat: 2
        });
    }

    implant(args) {
        const host = this.networkSim?.connectedHost;
        const target = (args || host?.ip || '').trim();
        if (!this._checkTool('implant')) return;
        if (!host || !this.networkSim.getConnectedHostInfo()) {
            this.ui.addLine('[!] Implant requires an active simulated host session.', '#ff4444');
            return;
        }
        if (target !== host.ip) {
            this.ui.addLine('[!] Implant target must match the connected host.', '#ff4444');
            return;
        }
        if ((host.accessLevel || 0) < 2) {
            this.ui.addLine('[!] Root access is required to deploy this in-game implant.', '#ff4444');
            return;
        }
        if (this.economy.hasImplant(host.ip)) {
            this.ui.addLine('[i] This host is already registered in your botnet.', '#ffcc00');
            return;
        }
        if (!this.economy.canAddImplant(host.ip)) {
            this.ui.addLine('[!] Botnet capacity reached.', '#ff4444');
            return;
        }
        this._runHackingTask('implant', target, 8000, 0, 8, 'Deploying simulated implant on', () => {
            if (this.economy.addImplant(host.ip)) {
                this.ui.addLine('[+] Unique simulated host added to botnet.', '#00ff00');
                this.scene._autoSave();
            }
        });
    }

    encrypt() {
        this._executeTool({
            label: 'Encrypting data',
            duration: 2000,
            onComplete: () => this._validateQuest('encrypt', ''),
            heat: 0
        });
    }

    anonymize() {
        this._executeTool({
            label: 'Connecting to Tor', duration: 1500, heat: 0,
            onComplete: () => {
                this.ui.addLine(`[+] Circuit established. Heat reduced.`, '#00ffff');
                this.reputation.coolHeat(Math.floor(15 / this.upgradeSystem.getHeatMultiplier()));
                this._validateQuest('anonymize', '');
            }
        });
    }

    vpnConnect() {
        this._executeTool({
            label: 'Connecting to VPN', duration: 1000, heat: 0,
            onComplete: () => {
                this.ui.addLine(`[+] VPN Connected. Heat reduced.`, '#00ffff');
                this.reputation.coolHeat(Math.floor(10 / this.upgradeSystem.getHeatMultiplier()));
                this._validateQuest('vpn-connect', '');
            }
        });
    }

    disconnect() {
        this.reputation.coolHeat(10);
        this.ui.addLine(`[OK] Connection dropped. Heat reduced.`, '#00ffff');
        this.scene._autoSave();
    }

    // ─── HELPERS ─────────────────────────────────────────────

    _runHackingTask(tool, target, baseDur, credits, baseHeat, label = null, extraCb = null) {
        if (!this._checkTool(tool)) return;
        const t = target || (this.networkSim?.connectedHost?.ip);
        if (!t && tool !== 'sniff') { this.ui.addLine(`[USAGE] ${tool} <target>`, '#ff8800'); return; }

        this._executeTool({
            label: `${label || tool + 'ing'} ${t}`,
            duration: baseDur,
            onComplete: () => {
                if (this._checkFail()) return;
                this.ui.addLine(`[+] ${tool.toUpperCase()} successful!`, '#00ff00');
                if (credits) this.economy.addCredits(credits);
                if (extraCb) extraCb();
                this._validateQuest(tool, t);
            },
            heat: baseHeat
        });
    }

    _executeTool({ label, duration, multiplier = 1, onComplete, heat = 0 }) {
        const actual = this._calcDuration(duration) * multiplier;
        this._showSpeedFeedback(actual, duration);
        this.ui.addLine(`[*] ${label}...`, '#ffff00');
        this.ui.showProcessing(actual, () => {
            onComplete();
            if (heat > 0) this._addHeat(heat);
        });
    }

    _checkTool(cmd) {
        if (!this.toolSystem.hasToolForCommand(cmd)) {
            this.ui.addLine(`[ERROR] Tool not installed for '${cmd}'.`, '#ff4444');
            return false;
        }
        return true;
    }

    _validateQuest(cmd, args) {
        const res = this.scene._validateQuestStep(cmd, args);
        this.scene._handleQuestResult(res);
    }

    _calcDuration(base) {
        let mult = this.upgradeSystem.getExecutionTimeMultiplier();
        if (this.questTracker.hasActiveQuest()) {
            const thresh = this.upgradeSystem.checkDifficultyThreshold(this.questTracker.activeQuest?.difficulty || 1);
            const penalty = thresh.penalties.find(p => p.type === 'cpu');
            if (penalty) mult *= penalty.multiplier;
        }
        return Math.max(500, Math.floor(base * mult));
    }

    _showSpeedFeedback(actual, base) {
        const red = Math.round((1 - actual / base) * 100);
        if (red > 5) this.ui.addLine(`  ⚡ CPU boost: ${red}% faster`, '#00ccff');
        else if (actual > base) this.ui.addLine(`  ⚠ Hardware deficit: +${Math.round((actual / base - 1) * 100)}% slower`, '#ff8800');
    }

    _addHeat(base) {
        let mult = this.upgradeSystem.getHeatMultiplier();
        const perf = this.scene.registry?.get('systems')?.performanceTracker;
        if (perf) mult *= perf.getApproachMultipliers().heatMult;
        const actual = Math.max(1, Math.ceil(base * mult));
        this.reputation.addHeat(actual);
        if (mult < 0.5) this.ui.addLine(`  🛡 Heat reduced: ${base} → ${actual} (${Math.round((1 - mult) * 100)}% blocked)`, '#00cccc');
    }

    _checkFail() {
        const q = this.questTracker.activeQuest;
        if (!q) return false;
        const diff = q.difficulty || 1;
        const ramRed = this.upgradeSystem.getFailChanceReduction();
        let extra = 0;
        const thresh = this.upgradeSystem.checkDifficultyThreshold(diff);
        const penalty = thresh.penalties.find(p => p.type === 'ram');
        if (penalty) extra = penalty.extraFailChance;
        const perf = this.scene.registry?.get('systems')?.performanceTracker;
        const appMult = perf ? perf.getApproachMultipliers().failMult : 1.0;
        const total = Math.max(0, (0.05 * diff * (1 - ramRed) + extra) * appMult);
        if (Math.random() < total) {
            this.ui.addLine('[!] OPERATION FAILED – insufficient memory buffer', '#ff4444');
            this.ui.addLine(`  RAM → ${Math.round(total * 100)}% fail chance`, '#ff8800');
            this._addHeat(4);
            if (perf) perf.recordFail();
            return true;
        }
        if (perf) perf.recordStep();
        return false;
    }
}

