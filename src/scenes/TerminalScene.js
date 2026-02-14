import TerminalUI from '../ui/TerminalUI.js';
import TerminalCommands from '../systems/TerminalCommands.js';

/**
 * TerminalScene v2.1 – Core gameplay scene.
 * Refactored to separate UI and Command logic.
 */
export default class TerminalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TerminalScene' });
        this._handleInput = this._handleInput.bind(this);
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a0a');
        this.cameras.main.fadeIn(300);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.toolSystem = systems.tools;
        this.questTracker = systems.questTracker;
        this.defenseSystem = systems.defense;

        // Initialize Helpers
        this.ui = new TerminalUI(this);
        this.ui.create();

        this.commands = new TerminalCommands(this, this.ui, systems);

        this.commandHistory = [];
        this.historyIndex = -1;
        this.inputBuffer = '';

        this._createInputHandler();
        this.ui.addLine('[HackerOS Terminal v2.1]', '#00aa00');
        this.ui.addLine('Type "help" for available commands.', '#00aa00');

        this._showQuestReminder();
        this._showThreatReminder();
    }

    _createInputHandler() {
        this.input.keyboard.off('keydown', this._handleInput);
        this.input.keyboard.on('keydown', this._handleInput);
    }

    _handleInput(event) {
        if (!this.scene.isActive()) return;
        if (this.ui.isProcessing) return;

        if (event.key === 'Enter') {
            const cmd = this.inputBuffer.trim();
            if (cmd) {
                this.commandHistory.push(cmd);
                this.historyIndex = this.commandHistory.length;
            }
            this.commands.execute(cmd); // Delegate to Command Handler
            this.inputBuffer = '';
            this.ui.updateInputText('');
        } else if (event.key === 'ArrowUp') {
            if (this.historyIndex > 0) {
                this.historyIndex--;
                this.inputBuffer = this.commandHistory[this.historyIndex] || '';
                this.ui.updateInputText(this.inputBuffer);
            }
        } else if (event.key === 'ArrowDown') {
            if (this.historyIndex < this.commandHistory.length - 1) {
                this.historyIndex++;
                this.inputBuffer = this.commandHistory[this.historyIndex] || '';
            } else {
                this.historyIndex = this.commandHistory.length;
                this.inputBuffer = '';
            }
            this.ui.updateInputText(this.inputBuffer);
        } else if (event.key === 'Backspace') {
            this.inputBuffer = this.inputBuffer.slice(0, -1);
            this.ui.updateInputText(this.inputBuffer);
        } else if (event.key === 'Tab') {
            event.preventDefault();
            // Autocomplete logic could be moved to UI or kept here
        } else if (event.key.length === 1) {
            if (this.inputBuffer.length < 60) {
                this.inputBuffer += event.key;
                this.ui.updateInputText(this.inputBuffer);
            }
        }
    }

    _goBack() {
        this.scene.start('DesktopScene');
    }

    _autoSave() {
        this.registry.events.emit('save-game');
    }

    _validateQuestStep(command, args) {
        if (!this.questTracker.hasActiveQuest()) return null;
        return this.questTracker.validateCommand(command, args);
    }

    _handleQuestResult(questValidation) {
        if (!questValidation) return;

        if (questValidation.valid && questValidation.stepCompleted) {
            this.ui.addLine(`[✓] Quest step completed!`, '#00ff00');

            if (questValidation.questCompleted) {
                const reward = this.questTracker.completeQuest();
                if (reward) {
                    this._showQuestComplete(reward);
                }
            } else {
                const nextStep = this.questTracker.getCurrentStep();
                if (nextStep) {
                    this.ui.addLine(`  Next: ${nextStep.command} ${nextStep.resolvedArgs || ''}`, '#00ccff');
                }
            }
        } else if (questValidation.valid === false && questValidation.message) {
            this.ui.addLine(`[!] ${questValidation.message}`, '#ff8800');
        }
    }

    _showQuestComplete(reward) {
        this.ui.addLine('═══════════════════════════════════', '#00ff00');
        this.ui.addLine('  ✓ QUEST COMPLETE!', '#00ff00');
        this.ui.addLine(`  ${reward.questName}`, '#00ccff');
        this.ui.addLine(`  +${reward.reward} credits`, '#00ff00');
        this.ui.addLine('═══════════════════════════════════', '#00ff00');

        this.economy.addCredits(reward.reward);
        this.reputation.addXP(reward.xpReward);
        this.reputation.addHeat(reward.heatGain);
        this._autoSave();
    }

    _showQuestReminder() {
        if (this.questTracker.hasActiveQuest()) {
            const q = this.questTracker.getActiveQuest();
            const step = this.questTracker.getCurrentStep();
            this.ui.addLine(`[ACTIVE QUEST] ${q.name}`, '#ffff00');
            if (step) {
                this.ui.addLine(`  Next step: ${step.command} ${step.resolvedArgs || ''}`, '#00ccff');
            }
        }
    }

    _showThreatReminder() {
        if (this.defenseSystem.hasActiveThreat()) {
            const threat = this.defenseSystem.getActiveThreat();
            this.ui.addLine(`${threat.icon} ACTIVE THREAT: ${threat.name}`, '#ff4444');
        }
    }
}
this.reputation = systems.reputation;
this.upgradeSystem = systems.upgrades;
this.toolSystem = systems.tools;
this.questTracker = systems.questTracker;
this.defenseSystem = systems.defense;
this.emitter = systems.emitter;

this.commandHistory = [];
this.historyIndex = -1;
this.isProcessing = false;
this.inputBuffer = '';
this.terminalSlowed = false;  // DDoS effect

this._createTerminalUI();
this._createInputHandler();
this._addLine('[HackerOS Terminal v2.0]', '#00aa00');
this._addLine('Type "help" for available commands.', '#00aa00');

// Show active quest reminder
if (this.questTracker.hasActiveQuest()) {
    const q = this.questTracker.getActiveQuest();
    const step = this.questTracker.getCurrentStep();
    this._addLine('', '#00ff00');
    this._addLine(`[ACTIVE QUEST] ${q.name}`, '#ffff00');
    if (step) {
        this._addLine(`  Next step: ${step.command} ${step.resolvedArgs || ''}`, '#00ccff');
    }
}

// Show active threat reminder
if (this.defenseSystem.hasActiveThreat()) {
    const threat = this.defenseSystem.getActiveThreat();
    this._addLine('', '#ff0000');
    this._addLine(`${threat.icon} ACTIVE THREAT: ${threat.name}`, '#ff4444');
    const nextCmd = threat.counterCommands[threat.counterProgress];
    if (nextCmd) this._addLine(`  Counter with: ${nextCmd}`, '#ff8800');
}

this._addLine('', '#00ff00');
    }

_createTerminalUI() {
    this.bg = this.add.graphics();
    this.bg.fillStyle(0x050505, 0.98);
    this.bg.fillRect(10, 10, 780, 580);
    this.bg.lineStyle(2, 0x00ff00, 0.6);
    this.bg.strokeRect(10, 10, 780, 580);

    // Title bar
    this.bg.fillStyle(0x002200, 0.9);
    this.bg.fillRect(10, 10, 780, 28);

    this.add.text(20, 14, 'root@hackeros:~$', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        color: '#00ff00'
    });

    // Close button
    const closeBtn = this.add.text(765, 14, '[X]', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        color: '#ff4444'
    }).setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => closeBtn.setColor('#ff8888'));
    closeBtn.on('pointerout', () => closeBtn.setColor('#ff4444'));
    closeBtn.on('pointerdown', () => this._goBack());

    // Output area
    this.outputLines = [];
    this.maxVisibleLines = 24;
    this.lineStartY = 45;

    // Input line
    this.promptText = this.add.text(20, 555, '> ', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#00ff00'
    });

    this.inputText = this.add.text(40, 555, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#33ff33'
    });

    // Cursor blink
    this.cursor = this.add.text(40, 555, '_', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#00ff00'
    });

    this.tweens.add({
        targets: this.cursor,
        alpha: 0,
        duration: 500,
        yoyo: true,
        repeat: -1
    });

    // Progress bar (hidden until needed)
    this.progressBar = new ProgressBar(this, 20, 520, 760, 20);
    this.progressBar.bgGraphics.setVisible(false);
    this.progressBar.fillGraphics.setVisible(false);
    this.progressBar.percentText.setVisible(false);

    // Threat timer text (hidden until threat)
    this.threatTimerText = this.add.text(400, 8, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '12px',
        color: '#ff4444'
    }).setOrigin(0.5, 0);
}

_createInputHandler() {
    this.input.keyboard.off('keydown', this._handleInput);
    this.input.keyboard.on('keydown', this._handleInput);
}

_handleInput(event) {
    if (!this.scene.isActive()) return;
    if (this.isProcessing) return;

    if (event.key === 'Enter') {
        const cmd = this.inputBuffer.trim();
        if (cmd) {
            this.commandHistory.push(cmd);
            this.historyIndex = this.commandHistory.length;
        }
        this._executeCommand(cmd);
        this.inputBuffer = '';
        this.inputText.setText('');
        this._updateCursor();
    } else if (event.key === 'ArrowUp') {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.inputBuffer = this.commandHistory[this.historyIndex] || '';
            this.inputText.setText(this.inputBuffer);
            this._updateCursor();
        }
    } else if (event.key === 'ArrowDown') {
        if (this.historyIndex < this.commandHistory.length - 1) {
            this.historyIndex++;
            this.inputBuffer = this.commandHistory[this.historyIndex] || '';
        } else {
            this.historyIndex = this.commandHistory.length;
            this.inputBuffer = '';
        }
        this.inputText.setText(this.inputBuffer);
        this._updateCursor();
    } else if (event.key === 'Backspace') {
        this.inputBuffer = this.inputBuffer.slice(0, -1);
        this.inputText.setText(this.inputBuffer);
        this._updateCursor();
    } else if (event.key === 'Tab') {
        event.preventDefault();
        this._autocomplete();
    } else if (event.key.length === 1) {
        if (this.inputBuffer.length < 60) {
            this.inputBuffer += event.key;
            this.inputText.setText(this.inputBuffer);
            this._updateCursor();
        }
    }
}

_autocomplete() {
    const allCmds = ['nmap', 'bruteforce', 'crack', 'sniff', 'exploit', 'wifi-crack', 'sqlinject',
        'webaudit', 'download', 'anonymize', 'vpn-connect', 'implant', 'encrypt',
        'status', 'tools', 'help', 'clear', 'back', 'disconnect', 'abandon'];
    const partial = this.inputBuffer.toLowerCase();
    if (!partial) return;
    const matches = allCmds.filter(c => c.startsWith(partial));
    if (matches.length === 1) {
        this.inputBuffer = matches[0] + ' ';
        this.inputText.setText(this.inputBuffer);
        this._updateCursor();
    } else if (matches.length > 1) {
        this._addLine(`> ${partial}`, '#888888');
        this._addLine(`  ${matches.join('  ')}`, '#888888');
    }
}

_updateCursor() {
    if (this.cursor && this.cursor.active) {
        this.cursor.setX(40 + this.inputBuffer.length * 8.4);
    }
}

_addLine(text, color = '#00ff00') {
    this.outputLines.push({ text, color });
    if (this.outputLines.length > this.maxVisibleLines) {
        this.outputLines.shift();
    }
    this._renderOutput();
}

_renderOutput() {
    if (this.outputTextObjects) {
        this.outputTextObjects.forEach(t => t.destroy());
    }
    this.outputTextObjects = [];

    this.outputLines.forEach((line, i) => {
        const t = this.add.text(20, this.lineStartY + i * 20, line.text, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: line.color,
            wordWrap: { width: 750 }
        });
        this.outputTextObjects.push(t);
    });
}

// ═══════════════════════════════════════════════════
//  COMMAND DISPATCHER
// ═══════════════════════════════════════════════════

_executeCommand(cmd) {
    if (!cmd) return;
    this._addLine(`> ${cmd}`, '#00cc00');

    const parts = cmd.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    // Check for defense counter first
    if (this.defenseSystem.hasActiveThreat()) {
        const counterResult = this.defenseSystem.counterThreat(command);
        if (counterResult) {
            if (counterResult.success) {
                this._addLine(`[DEFENSE] ✓ ${counterResult.message}`, '#00ff00');
                this._autoSave();
                return;
            } else if (counterResult.partial) {
                this._addLine(`[DEFENSE] ${counterResult.message}`, '#ffff00');
                return;
            }
            // If not matching, fall through to normal command
        }
    }

    // Hacking commands (require tools)
    const hackingCommands = {
        'nmap': () => this._cmdNmap(args),
        'bruteforce': () => this._cmdBruteforce(args),
        'crack': () => this._cmdCrack(args),
        'sniff': () => this._cmdSniff(),
        'exploit': () => this._cmdExploit(args),
        'wifi-crack': () => this._cmdWifiCrack(args),
        'sqlinject': () => this._cmdSqlInject(args),
        'webaudit': () => this._cmdWebAudit(args),
        'download': () => this._cmdDownload(args),
        'upload': () => this._cmdUpload(args),
        'anonymize': () => this._cmdAnonymize(),
        'vpn-connect': () => this._cmdVpnConnect(),
        'implant': () => this._cmdImplant(args),
        'encrypt': () => this._cmdEncrypt()
    };

    // System commands
    const systemCommands = {
        'help': () => this._cmdHelp(),
        'status': () => this._cmdStatus(),
        'tools': () => this._cmdTools(),
        'clear': () => this._cmdClear(),
        'back': () => this._goBack(),
        'disconnect': () => this._cmdDisconnect(),
        'abandon': () => this._cmdAbandon()
    };

    if (hackingCommands[command]) {
        hackingCommands[command]();
    } else if (systemCommands[command]) {
        systemCommands[command]();
    } else {
        this._addLine(`Command not found: ${command}`, '#ff4444');
        this._addLine('Type "help" for available commands.', '#888888');
    }
}

// ═══════════════════════════════════════════════════
//  HACKING COMMANDS (each produces realistic output)
// ═══════════════════════════════════════════════════

_checkTool(command) {
    if (!this.toolSystem.hasToolForCommand(command)) {
        const tool = this.toolSystem.getToolForCommand(command);
        const toolName = tool ? tool.name : command;
        this._addLine(`[ERROR] ${toolName} not installed.`, '#ff4444');
        this._addLine(`  Purchase it from the Upgrade Shop → Software tab.`, '#888888');
        return false;
    }
    return true;
}

_startAction(duration, callback) {
    this.isProcessing = true;
    this.progressBar.bgGraphics.setVisible(true);
    this.progressBar.fillGraphics.setVisible(true);
    this.progressBar.percentText.setVisible(true);
    this.promptText.setVisible(false);
    this.inputText.setVisible(false);
    this.cursor.setVisible(false);

    // Apply DDoS slowdown
    const finalDuration = this.terminalSlowed ? duration * 2 : duration;

    this.progressBar.start(finalDuration, () => {
        if (!this.scene.isActive()) return;
        this.progressBar.bgGraphics.setVisible(false);
        this.progressBar.fillGraphics.setVisible(false);
        this.progressBar.percentText.setVisible(false);
        this.promptText.setVisible(true);
        this.inputText.setVisible(true);
        this.cursor.setVisible(true);
        this.isProcessing = false;
        this.progressBar.reset();
        callback();
    });
}

_validateQuestStep(command, args) {
    if (!this.questTracker.hasActiveQuest()) return null;
    const result = this.questTracker.validateCommand(command, args);
    return result;
}

_handleQuestResult(questValidation) {
    if (!questValidation) return;

    if (questValidation.valid && questValidation.stepCompleted) {
        this._addLine(`[✓] Quest step completed!`, '#00ff00');

        if (questValidation.questCompleted) {
            const reward = this.questTracker.completeQuest();
            if (reward) {
                this._addLine('', '#00ff00');
                this._addLine('═══════════════════════════════════', '#00ff00');
                this._addLine('  ✓ QUEST COMPLETE!', '#00ff00');
                this._addLine(`  ${reward.questName}`, '#00ccff');
                this._addLine(`  +${reward.reward} credits`, '#00ff00');
                this._addLine(`  +${reward.xpReward} XP`, '#00ccff');
                this._addLine(`  +${reward.repReward} reputation`, '#ffff00');
                this._addLine(`  +${reward.heatGain}% heat`, '#ff8800');
                this._addLine('═══════════════════════════════════', '#00ff00');

                this.economy.addCredits(reward.reward);
                this.reputation.addXP(reward.xpReward);
                this.reputation.addReputation(reward.repReward);
                this.reputation.addHeat(reward.heatGain);

                // Play success sound
                this._playSuccessSound();
                this._autoSave();

                // Check for threats after quest completion
                this._checkThreats();
            }
        } else {
            // Show next step hint
            const nextStep = this.questTracker.getCurrentStep();
            if (nextStep) {
                this._addLine(`  Next: ${nextStep.command} ${nextStep.resolvedArgs || ''}`, '#00ccff');
            }
        }
    } else if (questValidation.valid === false && questValidation.message) {
        // Wrong step – show hint (only if quest is active)
        this._addLine(`[!] ${questValidation.message}`, '#ff8800');
    }
}

_cmdNmap(args) {
    if (!this._checkTool('nmap')) return;
    if (!args) { this._addLine('[USAGE] nmap <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 2000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Starting Nmap scan on ${ip}...`, '#ffff00');

    this._startAction(duration, () => {
        const ports = this._randomPorts();
        this._addLine(`[+] Host is up (${(Math.random() * 0.01 + 0.001).toFixed(3)}s latency)`, '#00ff00');
        this._addLine(`[+] PORT     STATE  SERVICE`, '#00ff00');
        ports.forEach(p => {
            this._addLine(`[+] ${p.port}/tcp  open   ${p.service}`, '#00ff00');
        });
        this._addLine(`[*] Scan complete. ${ports.length} open ports found.`, '#00ff00');

        this.reputation.addHeat(1);

        const questResult = this._validateQuestStep('nmap', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdBruteforce(args) {
    if (!this._checkTool('bruteforce')) return;
    if (!args) { this._addLine('[USAGE] bruteforce <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 4000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Hydra – brute-forcing ${ip}...`, '#ffff00');

    this._startAction(duration, () => {
        const user = ['admin', 'root', 'user', 'pi', 'guest'][Math.floor(Math.random() * 5)];
        const pass = ['password123', '12345', 'admin', 'letmein', 'qwerty'][Math.floor(Math.random() * 5)];
        this._addLine(`[*] Trying ${Math.floor(Math.random() * 500 + 100)} combinations...`, '#888888');
        this._addLine(`[+] VALID CREDENTIALS FOUND!`, '#00ff00');
        this._addLine(`[+] Login: ${user} / Password: ${pass}`, '#00ff00');
        this._addLine(`[+] Access granted to ${ip}`, '#00ff00');

        this.reputation.addHeat(3);
        this.economy.addCredits(15);

        const questResult = this._validateQuestStep('bruteforce', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdCrack(args) {
    if (!this._checkTool('crack')) return;
    if (!args) { this._addLine('[USAGE] crack <hash>', '#ff8800'); return; }

    const hash = args.trim();
    const crackBonus = this.upgradeSystem.getCrackBonus();
    const duration = 5000 * (1 - crackBonus) * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] John the Ripper – cracking hash ${hash}...`, '#ffff00');

    this._startAction(duration, () => {
        const cracked = ['hunter2', 'summer2024', 'dragon99', 'trustno1', 'monkey'][Math.floor(Math.random() * 5)];
        this._addLine(`[*] Loaded ${Math.floor(Math.random() * 3 + 1)} password hashes`, '#888888');
        this._addLine(`[*] Using wordlist: rockyou.txt (14.3M words)`, '#888888');
        this._addLine(`[+] ${hash}:${cracked}  (${['MD5', 'SHA1', 'SHA256'][Math.floor(Math.random() * 3)]})`, '#00ff00');
        this._addLine(`[+] 1 hash cracked, 0 remaining`, '#00ff00');

        this.reputation.addHeat(2);
        this.economy.addCredits(10);

        const questResult = this._validateQuestStep('crack', hash);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdSniff() {
    if (!this._checkTool('sniff')) return;

    const duration = 3000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Wireshark – capturing packets...`, '#ffff00');

    this._startAction(duration, () => {
        const packets = Math.floor(Math.random() * 500 + 200);
        this._addLine(`[+] Captured ${packets} packets`, '#00ff00');
        this._addLine(`[+] Protocols: TCP(${Math.floor(packets * 0.6)}), UDP(${Math.floor(packets * 0.3)}), ICMP(${Math.floor(packets * 0.1)})`, '#00ff00');
        this._addLine(`[+] Interesting: ${Math.floor(Math.random() * 5 + 1)} HTTP sessions, ${Math.floor(Math.random() * 3)} DNS queries`, '#00ff00');
        this._addLine(`[+] Credentials found in cleartext traffic: ${Math.floor(Math.random() * 3)}`, '#ffff00');

        this.reputation.addHeat(2);
        this.economy.addCredits(12);

        const questResult = this._validateQuestStep('sniff', '');
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdExploit(args) {
    if (!this._checkTool('exploit')) return;
    if (!args) { this._addLine('[USAGE] exploit <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 5000 * (1 - this.upgradeSystem.getSpeedBonus());
    const cves = ['CVE-2024-21762', 'CVE-2023-44487', 'CVE-2024-3400', 'CVE-2023-46604', 'CVE-2024-1709'];
    const cve = cves[Math.floor(Math.random() * cves.length)];
    this._addLine(`[*] Metasploit – targeting ${ip}...`, '#ffff00');

    this._startAction(duration, () => {
        this._addLine(`[*] Loading exploit: ${cve}`, '#888888');
        this._addLine(`[*] Payload: meterpreter/reverse_tcp`, '#888888');
        this._addLine(`[*] Setting RHOST → ${ip}`, '#888888');
        this._addLine(`[+] Exploit delivered successfully!`, '#00ff00');
        this._addLine(`[+] Meterpreter session 1 opened`, '#00ff00');
        this._addLine(`[+] Shell access obtained on ${ip}`, '#00ff00');

        this.reputation.addHeat(5);
        this.economy.addCredits(25);

        const questResult = this._validateQuestStep('exploit', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdWifiCrack(args) {
    if (!this._checkTool('wifi-crack')) return;
    if (!args) { this._addLine('[USAGE] wifi-crack <ssid>', '#ff8800'); return; }

    const ssid = args.trim();
    const duration = 4500 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Aircrack-ng – cracking "${ssid}"...`, '#ffff00');

    this._startAction(duration, () => {
        this._addLine(`[*] Capturing WPA handshake...`, '#888888');
        this._addLine(`[+] Handshake captured!`, '#00ff00');
        this._addLine(`[*] Testing keys... ${Math.floor(Math.random() * 1000 + 500)} keys/sec`, '#888888');
        const pass = ['password123', 'wifi2024', '12345678', 'qwerty99'][Math.floor(Math.random() * 4)];
        this._addLine(`[+] KEY FOUND: ${pass}`, '#00ff00');
        this._addLine(`[+] WiFi "${ssid}" cracked successfully`, '#00ff00');

        this.reputation.addHeat(3);
        this.economy.addCredits(18);

        const questResult = this._validateQuestStep('wifi-crack', ssid);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdSqlInject(args) {
    if (!this._checkTool('sqlinject')) return;
    if (!args) { this._addLine('[USAGE] sqlinject <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 4000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] SQLMap – testing ${ip} for injection...`, '#ffff00');

    this._startAction(duration, () => {
        const tables = Math.floor(Math.random() * 20 + 5);
        const rows = Math.floor(Math.random() * 50000 + 1000);
        this._addLine(`[*] Parameter: id (GET)`, '#888888');
        this._addLine(`[+] Type: UNION query`, '#00ff00');
        this._addLine(`[+] Backend DBMS: MySQL >= 5.6`, '#00ff00');
        this._addLine(`[+] ${tables} tables found`, '#00ff00');
        this._addLine(`[+] Dumping... ${rows.toLocaleString()} rows extracted`, '#00ff00');

        this.reputation.addHeat(4);
        this.economy.addCredits(20);

        const questResult = this._validateQuestStep('sqlinject', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdWebAudit(args) {
    if (!this._checkTool('webaudit')) return;
    if (!args) { this._addLine('[USAGE] webaudit <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 3500 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Burp Suite – scanning ${ip}...`, '#ffff00');

    this._startAction(duration, () => {
        const vulns = Math.floor(Math.random() * 5 + 2);
        this._addLine(`[+] Crawled ${Math.floor(Math.random() * 50 + 20)} endpoints`, '#00ff00');
        this._addLine(`[+] ${vulns} vulnerabilities found:`, '#ff8800');
        const vulnTypes = ['XSS (Reflected)', 'SQLi (Blind)', 'CSRF', 'IDOR', 'Open Redirect', 'File Upload', 'SSRF', 'XXE'];
        for (let i = 0; i < Math.min(vulns, 4); i++) {
            const v = vulnTypes[Math.floor(Math.random() * vulnTypes.length)];
            const sev = ['HIGH', 'MEDIUM', 'CRITICAL'][Math.floor(Math.random() * 3)];
            this._addLine(`  [${sev}] ${v}`, sev === 'CRITICAL' ? '#ff4444' : '#ff8800');
        }

        this.reputation.addHeat(3);
        this.economy.addCredits(15);

        const questResult = this._validateQuestStep('webaudit', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdDownload(args) {
    if (!args) { this._addLine('[USAGE] download <file>', '#ff8800'); return; }

    const file = args.trim();
    const duration = 2500 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Downloading data from ${file}...`, '#ffff00');

    this._startAction(duration, () => {
        const size = (Math.random() * 50 + 5).toFixed(1);
        this._addLine(`[+] Downloading... ${size}MB`, '#00ff00');
        this._addLine(`[+] Transfer complete. Data saved to /loot/`, '#00ff00');

        this.reputation.addHeat(1);

        const questResult = this._validateQuestStep('download', file);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdUpload(args) {
    if (!args) { this._addLine('[USAGE] upload <file>', '#ff8800'); return; }

    const file = args.trim();
    const duration = 2000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Uploading ${file} to target...`, '#ffff00');

    this._startAction(duration, () => {
        this._addLine(`[+] Uploading... 100%`, '#00ff00');
        this._addLine(`[+] File ${file} successfully delivered.`, '#00ff00');

        this.reputation.addHeat(1);

        const questResult = this._validateQuestStep('upload', file);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}


_cmdAnonymize() {
    if (!this._checkTool('anonymize')) return;

    const duration = 1500;
    this._addLine(`[*] Connecting to Tor network...`, '#ffff00');

    this._startAction(duration, () => {
        const nodes = Math.floor(Math.random() * 3 + 3);
        this._addLine(`[+] Circuit established through ${nodes} nodes`, '#00ff00');
        this._addLine(`[+] Exit node: ${['Romania', 'Iceland', 'Switzerland', 'Netherlands'][Math.floor(Math.random() * 4)]}`, '#00ff00');
        const coolAmount = 12 + this.toolSystem.getToolVersion('tor') * 3;
        this.reputation.coolHeat(coolAmount);
        this._addLine(`[+] Heat reduced by ${coolAmount}%`, '#00ffff');

        const questResult = this._validateQuestStep('anonymize', '');
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdVpnConnect() {
    if (!this._checkTool('vpn-connect')) return;

    const duration = 1000;
    this._addLine(`[*] Establishing VPN tunnel...`, '#ffff00');

    this._startAction(duration, () => {
        const countries = ['Sweden', 'Finland', 'Czech Republic', 'Japan', 'Singapore'];
        const country = countries[Math.floor(Math.random() * countries.length)];
        this._addLine(`[+] VPN connected → ${country}`, '#00ff00');
        this._addLine(`[+] IP masked. Encryption: AES-256-GCM`, '#00ff00');
        const coolAmount = 8 + this.toolSystem.getToolVersion('vpn') * 2;
        this.reputation.coolHeat(coolAmount);
        this._addLine(`[+] Heat reduced by ${coolAmount}%`, '#00ffff');

        const questResult = this._validateQuestStep('vpn-connect', '');
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdImplant(args) {
    if (!this._checkTool('implant')) return;
    if (!args) { this._addLine('[USAGE] implant <target-ip>', '#ff8800'); return; }

    const ip = args.trim();
    const duration = 4000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Deploying rootkit on ${ip}...`, '#ffff00');

    this._startAction(duration, () => {
        this._addLine(`[+] Rootkit installed at /usr/lib/.cache/`, '#00ff00');
        this._addLine(`[+] Persistence established via crontab`, '#00ff00');
        this._addLine(`[+] Backdoor listening on port ${Math.floor(Math.random() * 10000 + 30000)}`, '#00ff00');
        this._addLine(`[+] Target added to botnet. Passive income active!`, '#ffff00');

        this.economy.addImplant();
        this.reputation.addHeat(6);

        const questResult = this._validateQuestStep('implant', ip);
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

_cmdEncrypt() {
    if (!this._checkTool('encrypt')) return;

    const duration = 2000 * (1 - this.upgradeSystem.getSpeedBonus());
    this._addLine(`[*] Encrypting data with AES-256...`, '#ffff00');

    this._startAction(duration, () => {
        this._addLine(`[+] Data encrypted successfully`, '#00ff00');
        this._addLine(`[+] Key stored in secure vault`, '#00ff00');

        const questResult = this._validateQuestStep('encrypt', '');
        this._handleQuestResult(questResult);
        this._autoSave();
    });
}

// ═══════════════════════════════════════════════════
//  SYSTEM COMMANDS
// ═══════════════════════════════════════════════════

_cmdHelp() {
    this._addLine('┌──────────────────────────────────────────────┐', '#00aa00');
    this._addLine('│  ═══ HACKING TOOLS ═══                      │', '#00aa00');
    this._addLine('│  nmap <ip>       Scan target network         │', '#00aa00');
    this._addLine('│  bruteforce <ip> Brute-force credentials     │', '#00aa00');
    this._addLine('│  crack <hash>    Crack password hash         │', '#00aa00');
    this._addLine('│  sniff           Capture network packets     │', '#00aa00');
    this._addLine('│  exploit <ip>    Deploy exploit              │', '#00aa00');
    this._addLine('│  wifi-crack <s>  Crack WiFi password         │', '#00aa00');
    this._addLine('│  webaudit <ip>   Web vulnerability scan      │', '#00aa00');
    this._addLine('│  download <file> Download data from target   │', '#00aa00');
    this._addLine('│  upload <file>   Upload data to target       │', '#00aa00');
    this._addLine('│  implant <ip>    Install backdoor (botnet)   │', '#00aa00');
    this._addLine('│  encrypt         Encrypt stolen data         │', '#00aa00');

    this._addLine('│  ═══ DEFENSE ═══                             │', '#00aa00');
    this._addLine('│  anonymize       Route through Tor (-heat)   │', '#00aa00');
    this._addLine('│  vpn-connect     Activate VPN (-heat)        │', '#00aa00');
    this._addLine('│  disconnect      Emergency disconnect        │', '#00aa00');
    this._addLine('│  ═══ SYSTEM ═══                              │', '#00aa00');
    this._addLine('│  status          Show active quest progress  │', '#00aa00');
    this._addLine('│  tools           List installed tools        │', '#00aa00');
    this._addLine('│  abandon         Abandon current quest       │', '#00aa00');
    this._addLine('│  clear           Clear terminal              │', '#00aa00');
    this._addLine('│  back            Return to desktop           │', '#00aa00');
    this._addLine('└──────────────────────────────────────────────┘', '#00aa00');
}

_cmdStatus() {
    if (!this.questTracker.hasActiveQuest()) {
        this._addLine('[i] No active quest. Visit DarkNet Contracts.', '#888888');
        return;
    }

    const statusLines = this.questTracker.getStatusText().split('\n');
    statusLines.forEach(line => {
        let color = '#00ff00';
        if (line.includes('✓')) color = '#00ff00';
        else if (line.includes('→')) color = '#ffff00';
        else if (line.includes('○')) color = '#888888';
        else if (line.includes('NEXT:')) color = '#00ccff';
        else if (line.includes('═══')) color = '#00aa00';
        this._addLine(line, color);
    });
}

_cmdTools() {
    const installed = this.toolSystem.getInstalledTools();
    const available = this.toolSystem.getAvailableTools(this.reputation.getLevel());

    this._addLine('┌── INSTALLED TOOLS ──┐', '#00aa00');
    if (installed.length === 0) {
        this._addLine('│  (none)             │', '#888888');
    } else {
        installed.forEach(t => {
            this._addLine(`│  ${t.icon} ${t.name} v${t.version}  [${t.command}]`, '#00ff00');
        });
    }

    if (available.length > 0) {
        this._addLine('├── AVAILABLE ────────┤', '#ffff00');
        available.forEach(t => {
            this._addLine(`│  ${t.icon} ${t.name} – ${t.baseCost}💰  [lvl ${t.unlockLevel}+]`, '#ffff00');
        });
    }
    this._addLine('└─────────────────────┘', '#00aa00');
}

_cmdDisconnect() {
    const coolAmount = 10 + Math.floor(this.upgradeSystem.upgrades.proxy.level * 2);
    this.reputation.coolHeat(coolAmount);
    this._addLine(`[OK] Connection dropped. Heat reduced by ${coolAmount}%`, '#00ffff');
    this._autoSave();
}

_cmdAbandon() {
    if (!this.questTracker.hasActiveQuest()) {
        this._addLine('[i] No active quest to abandon.', '#888888');
        return;
    }
    const q = this.questTracker.getActiveQuest();
    this.questTracker.abandonQuest();
    this._addLine(`[!] Quest "${q.name}" abandoned.`, '#ff8800');
    this._addLine(`[!] Reputation penalty applied.`, '#ff4444');
    this.reputation.addHeat(5);
    this._autoSave();
}

_cmdClear() {
    this.outputLines = [];
    this._renderOutput();
}

// ═══════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════

_randomPorts() {
    const allPorts = [
        { port: '21', service: 'ftp' },
        { port: '22', service: 'ssh' },
        { port: '23', service: 'telnet' },
        { port: '25', service: 'smtp' },
        { port: '53', service: 'dns' },
        { port: '80', service: 'http' },
        { port: '110', service: 'pop3' },
        { port: '443', service: 'https' },
        { port: '445', service: 'smb' },
        { port: '3306', service: 'mysql' },
        { port: '3389', service: 'rdp' },
        { port: '5432', service: 'postgresql' },
        { port: '8080', service: 'http-proxy' },
        { port: '8443', service: 'https-alt' }
    ];

    const count = Math.floor(Math.random() * 4) + 2;
    const shuffled = allPorts.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).sort((a, b) => parseInt(a.port) - parseInt(b.port));
}

_checkThreats() {
    const result = this.defenseSystem.checkForThreats(
        this.reputation.reputation,
        this.reputation.heat,
        this.upgradeSystem
    );

    if (result) {
        if (result.type === 'auto-blocked') {
            this._addLine('', '#00ff00');
            this._addLine(`[DEFENSE] ${result.threat.icon} ${result.threat.autoBlockMessage}`, '#00ff00');
        } else if (result.type === 'active') {
            this._addLine('', '#ff0000');
            this._addLine(`${result.threat.icon} ${result.threat.description}`, '#ff4444');
            if (result.threat.counterCommands.length > 0) {
                this._addLine(`  Counter with: ${result.threat.counterCommands[0]}`, '#ff8800');
                const timeLeft = Math.floor(result.threat.responseTime / 1000);
                this._addLine(`  Time remaining: ${timeLeft}s`, '#ff4444');
            } else {
                // Unavoidable (SWAT raid)
                this.defenseSystem.checkExpiredThreats(this.economy, this.reputation);
                this._addLine(`  ${result.threat.failMessage}`, '#ff4444');
            }
        }
    }
}

_playSuccessSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523, 659, 784]; // C5, E5, G5
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3 + i * 0.15);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(audioCtx.currentTime + i * 0.15);
            osc.stop(audioCtx.currentTime + 0.3 + i * 0.15);
        });
    } catch (e) { /* Audio not available */ }
}

_goBack() {
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(200, () => {
        this.scene.start('DesktopScene');
    });
}

_autoSave() {
    const saveManager = this.registry.get('saveManager');
    if (saveManager) saveManager();
}

shutdown() {
    this.input.keyboard.off('keydown', this._handleInput);
    if (this.progressBar) this.progressBar.destroy();
}
}
