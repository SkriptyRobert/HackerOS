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
    }

    execute(cmdString) {
        if (!cmdString) return;
        this.ui.addLine(`> ${cmdString}`, '#00cc00');

        const parts = cmdString.split(' ');
        const command = parts[0].toLowerCase();
        const args = parts.slice(1).join(' ');

        // Check for defense counter first
        if (this.defenseSystem.hasActiveThreat()) {
            const counterResult = this.defenseSystem.counterThreat(command);
            if (counterResult) {
                if (counterResult.success) {
                    this.ui.addLine(`[DEFENSE] ✓ ${counterResult.message}`, '#00ff00');
                    this.scene._autoSave();
                    return;
                } else if (counterResult.partial) {
                    this.ui.addLine(`[DEFENSE] ${counterResult.message}`, '#ffff00');
                    return;
                }
            }
        }

        // Dispatch
        if (this[command]) {
            this[command](args);
        } else {
            this.handleUnknown(command);
        }
    }

    handleUnknown(command) {
        // Map common hacking commands to methods if not directly matched by name
        const commandMap = {
            'nmap': 'nmap', 'bruteforce': 'bruteforce', 'crack': 'crack',
            'sniff': 'sniff', 'exploit': 'exploit', 'wifi-crack': 'wifiCrack',
            'sqlinject': 'sqlInject', 'webaudit': 'webAudit', 'download': 'download',
            'upload': 'upload', 'anonymize': 'anonymize', 'vpn-connect': 'vpnConnect',
            'implant': 'implant', 'encrypt': 'encrypt',
            'status': 'status', 'tools': 'tools', 'help': 'help',
            'clear': 'clear', 'back': 'back', 'disconnect': 'disconnect', 'abandon': 'abandon'
        };

        if (commandMap[command]) {
            this[commandMap[command]](arguments[1]); // Pass args if any (though logic above already passed args)
        } else {
            this.ui.addLine(`Command not found: ${command}`, '#ff4444');
            this.ui.addLine('Type "help" for available commands.', '#888888');
        }
    }

    // ═══════════════════════════════════════════════════
    //  HACKING COMMANDS
    // ═══════════════════════════════════════════════════

    nmap(args) {
        if (!this._checkTool('nmap')) return;
        if (!args) { this.ui.addLine('[USAGE] nmap <target-ip>', '#ff8800'); return; }

        const ip = args.trim();
        const duration = 2000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Starting Nmap scan on ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            const ports = this._randomPorts();
            this.ui.addLine(`[+] Host is up (${(Math.random() * 0.01 + 0.001).toFixed(3)}s latency)`, '#00ff00');
            this.ui.addLine(`[+] PORT     STATE  SERVICE`, '#00ff00');
            ports.forEach(p => {
                this.ui.addLine(`[+] ${p.port}/tcp  open   ${p.service}`, '#00ff00');
            });
            this.ui.addLine(`[*] Scan complete. ${ports.length} open ports found.`, '#00ff00');
            this.reputation.addHeat(1);
            this._validateQuest('nmap', ip);
        });
    }

    bruteforce(args) {
        if (!this._checkTool('bruteforce')) return;
        if (!args) { this.ui.addLine('[USAGE] bruteforce <target-ip>', '#ff8800'); return; }

        const ip = args.trim();
        const duration = 4000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Hydra – brute-forcing ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] VALID CREDENTIALS FOUND!`, '#00ff00');
            this.ui.addLine(`[+] Access granted to ${ip}`, '#00ff00');
            this.reputation.addHeat(3);
            this.economy.addCredits(15);
            this._validateQuest('bruteforce', ip);
        });
    }

    crack(args) {
        if (!this._checkTool('crack')) return;
        if (!args) { this.ui.addLine('[USAGE] crack <hash>', '#ff8800'); return; }

        const hash = args.trim();
        const duration = 5000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] John the Ripper – cracking hash ${hash}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Hash cracked: ${hash}:password123`, '#00ff00');
            this.reputation.addHeat(2);
            this.economy.addCredits(10);
            this._validateQuest('crack', hash);
        });
    }

    sniff() {
        if (!this._checkTool('sniff')) return;
        const duration = 3000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Wireshark – capturing packets...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Captured 500 packets`, '#00ff00');
            this.reputation.addHeat(2);
            this.economy.addCredits(12);
            this._validateQuest('sniff', '');
        });
    }

    exploit(args) {
        if (!this._checkTool('exploit')) return;
        if (!args) { this.ui.addLine('[USAGE] exploit <target-ip>', '#ff8800'); return; }

        const ip = args.trim();
        const duration = 5000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Metasploit – targeting ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Exploit delivered successfully!`, '#00ff00');
            this.reputation.addHeat(5);
            this.economy.addCredits(25);
            this._validateQuest('exploit', ip);
        });
    }

    wifiCrack(args) {
        if (!this._checkTool('wifi-crack')) return;
        if (!args) { this.ui.addLine('[USAGE] wifi-crack <ssid>', '#ff8800'); return; }

        const ssid = args.trim();
        const duration = 4500 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Aircrack-ng – cracking "${ssid}"...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Handshake captured! KEY FOUND: password123`, '#00ff00');
            this.reputation.addHeat(3);
            this.economy.addCredits(18);
            this._validateQuest('wifi-crack', ssid);
        });
    }

    sqlInject(args) {
        if (!this._checkTool('sqlinject')) return;
        if (!args) { this.ui.addLine('[USAGE] sqlinject <target-ip>', '#ff8800'); return; }

        const ip = args.trim();
        const duration = 4000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] SQLMap – testing ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] SQL Injection successful! Tables dumped.`, '#00ff00');
            this.reputation.addHeat(4);
            this.economy.addCredits(20);
            this._validateQuest('sqlinject', ip);
        });
    }

    webAudit(args) {
        if (!this._checkTool('webaudit')) return;
        if (!args) { this.ui.addLine('[USAGE] webaudit <target-ip>', '#ff8800'); return; }

        const ip = args.trim();
        const duration = 3500 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Burp Suite – scanning ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Vulnerabilities found: XSS, CSRF`, '#00ff00');
            this.reputation.addHeat(3);
            this.economy.addCredits(15);
            this._validateQuest('webaudit', ip);
        });
    }

    download(args) {
        if (!args) { this.ui.addLine('[USAGE] download <file>', '#ff8800'); return; }
        const file = args.trim();
        const duration = 2500 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Downloading ${file}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Download complete. Saved to /loot/`, '#00ff00');
            this.reputation.addHeat(1);
            this._validateQuest('download', file);
        });
    }

    upload(args) {
        if (!args) { this.ui.addLine('[USAGE] upload <file>', '#ff8800'); return; }
        const file = args.trim();
        const duration = 2000 * (1 - this.upgradeSystem.getSpeedBonus());
        this.ui.addLine(`[*] Uploading ${file}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Upload complete.`, '#00ff00');
            this.reputation.addHeat(1);
            this._validateQuest('upload', file);
        });
    }

    implant(args) {
        if (!this._checkTool('implant')) return;
        if (!args) { this.ui.addLine('[USAGE] implant <target-ip>', '#ff8800'); return; }
        const ip = args.trim();
        const duration = 4000;
        this.ui.addLine(`[*] Deploying rootkit on ${ip}...`, '#ffff00');

        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Rootkit installed!`, '#00ff00');
            this.economy.addImplant();
            this.reputation.addHeat(6);
            this._validateQuest('implant', ip);
        });
    }

    encrypt() {
        if (!this._checkTool('encrypt')) return;
        const duration = 2000;
        this.ui.addLine(`[*] Encrypting data...`, '#ffff00');
        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Data encrypted.`, '#00ff00');
            this._validateQuest('encrypt', '');
        });
    }

    anonymize() {
        if (!this._checkTool('anonymize')) return;
        const duration = 1500;
        this.ui.addLine(`[*] Connecting to Tor...`, '#ffff00');
        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] Circuit established. Heat reduced.`, '#00ffff');
            this.reputation.coolHeat(15);
            this._validateQuest('anonymize', '');
        });
    }

    vpnConnect() {
        if (!this._checkTool('vpn-connect')) return;
        const duration = 1000;
        this.ui.addLine(`[*] Connecting to VPN...`, '#ffff00');
        this.ui.showProcessing(duration, () => {
            this.ui.addLine(`[+] VPN Connected. Heat reduced.`, '#00ffff');
            this.reputation.coolHeat(10);
            this._validateQuest('vpn-connect', '');
        });
    }

    disconnect() {
        this.reputation.coolHeat(10);
        this.ui.addLine(`[OK] Connection dropped. Heat reduced.`, '#00ffff');
        this.scene._autoSave();
    }

    // ═══════════════════════════════════════════════════
    //  SYSTEM COMMANDS
    // ═══════════════════════════════════════════════════

    help() {
        this.ui.addLine('┌── AVAILABLE COMMANDS ──┐', '#00aa00');
        this.ui.addLine('│ nmap, bruteforce, crack, sniff, exploit │', '#00aa00');
        this.ui.addLine('│ wifi-crack, sqlinject, webaudit         │', '#00aa00');
        this.ui.addLine('│ download, upload, implant, encrypt      │', '#00aa00');
        this.ui.addLine('│ status, tools, clear, back, exit        │', '#00aa00');
        this.ui.addLine('└────────────────────────┘', '#00aa00');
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

    // ═══════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════

    _checkTool(command) {
        if (!this.toolSystem.hasToolForCommand(command)) {
            this.ui.addLine(`[ERROR] Tool not installed for '${command}'.`, '#ff4444');
            return false;
        }
        return true;
    }

    _validateQuest(command, args) {
        const result = this.scene._validateQuestStep(command, args); // Delegate back for simplicity or move logic here
        this.scene._handleQuestResult(result);
    }

    _randomPorts() {
        return [{ port: '80', service: 'http' }, { port: '443', service: 'https' }];
    }
}
