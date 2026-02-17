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

    shutdown() {
        // Critical: remove keyboard listener to prevent duplicates on scene restart
        if (this.input && this.input.keyboard) {
            this.input.keyboard.off('keydown', this._handleInput);
        }
    }
}
