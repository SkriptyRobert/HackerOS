import TerminalUI from '../ui/TerminalUI.js';
import TerminalCommands from '../systems/TerminalCommands.js';
import NPCPanel from '../ui/NPCPanel.js';
import { addBackdrop } from '../ui/SceneBackdrop.js';

/**
 * TerminalScene v3 – Responsive layout, intel dossier sidebar.
 * All positions computed relative to game dimensions (this.scale.width/height).
 */
export default class TerminalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TerminalScene' });
        this._handleInput = this._handleInput.bind(this);
    }

    create() {
        this.cameras.main.setBackgroundColor('#020403');
        this.cameras.main.fadeIn(300);
        addBackdrop(this, 'bg_terminal', 0.5);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.toolSystem = systems.tools;
        this.questTracker = systems.questTracker;
        this.defenseSystem = systems.defense;
        this.systems = systems;
        this.emitter = systems.emitter;

        // ─── Responsive layout ──────────────────────────────
        const W = this.scale.width;
        const H = this.scale.height;
        const margin = Math.round(W * 0.015);       // ~12px at 800
        const panelW = Math.round(W * 0.25);        // 25% for intel
        const termX = panelW + margin * 2;
        const termW = W - termX - margin;
        const termH = H - margin * 2;

        // ─── Scanline overlay (CRT effect) ──────────────────
        this._createScanlines(W, H);

        // ─── Intel Dossier (left) ───────────────────────────
        this.npcPanel = new NPCPanel(this, margin, margin, panelW, termH);
        this.npcPanel.create();
        this.npcPanel.isCollapsed = false;
        this.npcPanel.container.x = margin;

        // ─── Terminal (right) ───────────────────────────────
        this.terminal = new TerminalUI(this, termX, margin, termW, termH);
        this.terminal.create();

        this.commands = new TerminalCommands(this, this.terminal, systems);

        this.commandHistory = [];
        this.historyIndex = -1;
        this.inputBuffer = '';

        this._createInputHandler();
        this.terminal.addLine('[HackerOS Terminal v3.1]', '#00aa00');
        this.terminal.addLine('Type "help" for commands. Shell unlocks after a successful attack.', '#00aa00');

        if (this.registry.get('autoProbe')) {
            this.registry.set('autoProbe', false);
            this.time.delayedCall(200, () => this.commands.execute('probe corporate'));
        }

        this._showQuestReminder();
        this._showThreatReminder();
        this._updateNPCPanel();

        // Mobile keyboard workaround and scroll handling
        this._createMobileInputWorkaround();
        this._setupScrolling();

        // Listen for NPC messages
        this.emitter.on('npc-message', (msg) => {
            this.terminal.addNPCMessage(msg);
        }, this);

        // Listen for quest events to update NPC panel
        this.emitter.on('quest-updated', () => this._updateNPCPanel(), this);
        this.emitter.on('quest-completed', () => this._updateNPCPanel(), this);
    }

    // ─── CRT Scanline Effect ─────────────────────────────────
    _createScanlines(w, h) {
        const gfx = this.add.graphics();
        gfx.setDepth(200);
        gfx.setAlpha(0.07);
        for (let y = 0; y < h; y += 3) {
            gfx.fillStyle(0x000000, 1);
            gfx.fillRect(0, y, w, 1);
        }
    }

    _createInputHandler() {
        this.input.keyboard.off('keydown', this._handleInput);
        this.input.keyboard.on('keydown', this._handleInput);
    }

    _handleInput(event) {
        if (!this.scene.isActive()) return;
        if (this.terminal.isProcessing) return;

        const sm = this.systems?.soundManager;

        if (event.key === 'Enter') {
            const cmd = this.inputBuffer.trim();
            if (cmd) {
                this.commandHistory.push(cmd);
                this.historyIndex = this.commandHistory.length;
            }
            if (sm) sm.playSFX('connect');
            this.commands.execute(cmd);
            this.inputBuffer = '';
            this.terminal.updateInputText('');
            if (this.mobileInput) this.mobileInput.value = '';

            // Auto-scroll to bottom on command execute
            this.terminal.scrollOffset = 0;
            this.terminal.renderOutput();
        } else if (event.key === 'ArrowUp') {
            if (this.historyIndex > 0) {
                this.historyIndex--;
                this.inputBuffer = this.commandHistory[this.historyIndex] || '';
                this.terminal.updateInputText(this.inputBuffer);
                if (this.mobileInput) this.mobileInput.value = this.inputBuffer;
            }
        } else if (event.key === 'ArrowDown') {
            if (this.historyIndex < this.commandHistory.length - 1) {
                this.historyIndex++;
                this.inputBuffer = this.commandHistory[this.historyIndex] || '';
            } else {
                this.historyIndex = this.commandHistory.length;
                this.inputBuffer = '';
            }
            this.terminal.updateInputText(this.inputBuffer);
            if (this.mobileInput) this.mobileInput.value = this.inputBuffer;
        } else if (event.key === 'Backspace') {
            // Phaser backspace handler, keep mobile input in sync if it fired this
            this.inputBuffer = this.inputBuffer.slice(0, -1);
            this.terminal.updateInputText(this.inputBuffer);
        } else if (event.key === 'Tab') {
            event.preventDefault();
        } else if (event.key.length === 1) {
            if (this.inputBuffer.length < 60) {
                this.inputBuffer += event.key;
                this.terminal.updateInputText(this.inputBuffer);
                if (sm) sm.playSFX('keystroke');
                if (this.mobileInput && this.mobileInput.value !== this.inputBuffer) {
                    this.mobileInput.value = this.inputBuffer;
                }
            }
        }
    }

    _setupScrolling() {
        // 1. Mouse wheel
        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
            const scrollDir = Math.sign(deltaY);
            // Delta Y positive means scroll down the physical mouse wheel (view older history)
            this.terminal.scroll(scrollDir * 2);
        });

        // 2. Touch/Drag scrolling
        let touchStartScrollY = 0;
        this.input.on('pointerdown', (pointer) => {
            if (pointer.x > this.terminal.x && pointer.x < this.terminal.x + this.terminal.width &&
                pointer.y > this.terminal.y && pointer.y < this.terminal.y + this.terminal.height) {

                touchStartScrollY = pointer.y;

                // Focus hidden input on touch only, preventing desktop OS suggestions/double-input
                if (this.mobileInput) {
                    if (pointer.pointerType === 'touch') {
                        this.mobileInput.focus();
                    } else {
                        // Desktop users: ensure it's unfocused so Phaser's native keyboard dominates
                        this.mobileInput.blur();
                    }
                }
            } else {
                if (this.mobileInput) {
                    this.mobileInput.blur();
                }
            }
        });

        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;

            // Only scroll if touching inside terminal
            if (pointer.x > this.terminal.x && pointer.x < this.terminal.x + this.terminal.width) {
                const diff = touchStartScrollY - pointer.y;

                // Roughly delta 20px Y is 1 line scroll
                if (Math.abs(diff) > 20) {
                    const linesToScroll = Math.sign(diff) * Math.floor(Math.abs(diff) / 20);
                    this.terminal.scroll(linesToScroll);
                    touchStartScrollY = pointer.y; // reset for continuous drag
                }
            }
        });
    }

    _createMobileInputWorkaround() {
        // Create a hidden input element overlaid on the canvas to summon mobile keyboards
        this.mobileInput = document.createElement('input');
        this.mobileInput.type = 'text';
        this.mobileInput.autocapitalize = 'none'; // 'none' is more standard than 'off'
        this.mobileInput.autocomplete = 'off';
        this.mobileInput.spellcheck = false;
        this.mobileInput.setAttribute('autocorrect', 'off'); // Crucial for Safari/iOS
        this.mobileInput.setAttribute('data-form-type', 'other'); // Hints to OS to disable rich suggestions
        this.mobileInput.tabIndex = -1; // Prevent tab focus on PC
        this.mobileInput.style.position = 'absolute';
        this.mobileInput.style.opacity = 0;
        this.mobileInput.style.zIndex = -1; // hide behind canvas
        this.mobileInput.style.left = '0';
        this.mobileInput.style.top = '0';
        this.mobileInput.style.width = '100%';
        this.mobileInput.style.height = '100%';
        this.mobileInput.style.pointerEvents = 'none'; // prevent intercepting touch accidentally
        document.body.appendChild(this.mobileInput);

        // Map native browser input events to our buffer
        this._nativeInputListener = (e) => {
            e.preventDefault();
            this.inputBuffer = e.target.value;
            this.terminal.updateInputText(this.inputBuffer);
        };

        this._nativeKeydownListener = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                // manually trigger our handleInput
                this._handleInput({ key: 'Enter' });
                // Note: mobileInput is cleared inside _handleInput on Enter
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this._handleInput({ key: 'ArrowUp' });
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                this._handleInput({ key: 'ArrowDown' });
            }
        };

        this.mobileInput.addEventListener('input', this._nativeInputListener);
        this.mobileInput.addEventListener('keydown', this._nativeKeydownListener);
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
            this.terminal.addLine(`[✓] Quest step completed!`, '#00ff00');

            if (questValidation.questCompleted) {
                const reward = this.questTracker.completeQuest();
                if (reward) {
                    this._showQuestComplete(reward);
                }
            } else {
                const nextStep = this.questTracker.getCurrentStep();
                if (nextStep) {
                    this.terminal.addLine(`  → ${nextStep.description}`, '#00ccff');
                }
            }
        } else if (questValidation.valid === false && questValidation.message) {
            this.terminal.addLine(`[!] ${questValidation.message}`, '#ff8800');
        }
    }

    _showQuestComplete(reward) {
        const performance = this.systems.performanceTracker;
        const grade = performance.calculateGrade(reward.difficulty || 1);
        const approach = performance.getApproachMultipliers();
        const finalCredits = Math.floor(reward.reward * grade.multiplier * approach.rewardMult);

        this.terminal.addLine('═══════════════════════════════════', '#00ff00');
        this.terminal.addLine('  ✓ QUEST COMPLETE!', '#00ff00');
        this.terminal.addLine(`  ${reward.questName}`, '#00ccff');
        this.terminal.addLine(`  GRADE: ${grade.grade} – ${grade.label}`, '#ffff00');
        this.terminal.addLine(`  +${finalCredits} credits (base ${reward.reward})`, '#00ff00');
        this.terminal.addLine(`  +${reward.xpReward} XP  |  +${reward.repReward || 0} reputation`, '#00ccff');
        this.terminal.addLine('═══════════════════════════════════', '#00ff00');

        this.economy.addCredits(finalCredits);
        this.reputation.addXP(reward.xpReward);
        if (reward.repReward) this.reputation.addReputation(reward.repReward);
        this.reputation.addHeat(reward.heatGain);
        performance.reset();
        this._autoSave();
        this._updateNPCPanel();
    }

    _updateNPCPanel() {
        if (!this.npcPanel || !this.systems) return;

        const activeQuest = this.systems.questTracker.getActiveQuest();
        if (activeQuest) {
            const handle = this.systems.npcSystem.getNPCHandleForQuest(activeQuest.category);
            const npc = this.systems.npcSystem.getNPC(handle);
            const targets = this.systems.questTracker.getActiveTargets();
            const step = this.systems.questTracker.getCurrentStep();
            const done = this.systems.questTracker.getCompletedStepsCount();
            const total = this.systems.questTracker.getTotalSteps();

            this.npcPanel.update({
                activeQuest,
                targets,
                npc: npc || { handle: 'Contact', themeColor: '#00ff00' },
                currentStep: step,
                progress: { done, total }
            });
        } else {
            this.npcPanel.update({ activeQuest: null });
        }
    }

    _showQuestReminder() {
        if (this.questTracker.hasActiveQuest()) {
            const q = this.questTracker.getActiveQuest();
            this.terminal.addLine(`[ACTIVE QUEST] ${q.name}`, '#ffff00');
            this.terminal.addLine(`  Briefing loaded. Check INTEL panel.`, '#888888');
        }
    }

    _showThreatReminder() {
        if (this.defenseSystem.hasActiveThreat()) {
            const threat = this.defenseSystem.getActiveThreat();
            this.terminal.addLine(`${threat.icon} ACTIVE THREAT: ${threat.name}`, '#ff4444');
        }
    }

    shutdown() {
        if (this.input && this.input.keyboard) {
            this.input.keyboard.off('keydown', this._handleInput);
        }
        if (this.emitter) {
            this.emitter.off('npc-message', undefined, this);
            this.emitter.off('quest-updated', undefined, this);
            this.emitter.off('quest-completed', undefined, this);
        }

        // Cleanup terminal UI
        if (this.terminal) {
            this.terminal.destroy();
        }

        // Cleanup mobile input workaround
        if (this.mobileInput) {
            this.mobileInput.removeEventListener('input', this._nativeInputListener);
            this.mobileInput.removeEventListener('keydown', this._nativeKeydownListener);
            if (this.mobileInput.parentNode) {
                this.mobileInput.parentNode.removeChild(this.mobileInput);
            }
            this.mobileInput = null;
        }
    }
}
