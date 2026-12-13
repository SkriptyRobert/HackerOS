import MissionUI from '../ui/MissionUI.js';

/**
 * MissionScene v2.1 – DarkNet Contracts
 * Refactored to use MissionUI for rendering.
 */
export default class MissionScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MissionScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a0a');
        this.cameras.main.fadeIn(300);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.questTracker = systems.questTracker;
        this.toolSystem = systems.tools;
        this.upgradeSystem = systems.upgrades;

        this.ui = new MissionUI(this);
        this.ui.create();

        this.scrollOffset = 0;

        // If a quest is active, show its status, otherwise list
        if (this.questTracker.hasActiveQuest()) {
            this._showActiveQuest();
        } else {
            this._showQuestList();
        }
    }

    _showQuestList() {
        const playerLevel = this.reputation.getLevel();
        const availableQuests = this.questTracker.getAvailableQuests(playerLevel);
        const completedIds = this.questTracker.getCompletedQuests();

        // Calculate dynamic properties for display (rewards etc)
        const displayQuests = availableQuests.map(q => {
            const rewardMult = this.upgradeSystem.getRewardMultiplier();
            const riskReduction = this.upgradeSystem.getRiskReduction();
            return {
                ...q,
                effectiveReward: Math.floor(q.reward * rewardMult),
                effectiveRisk: Math.max(2, q.detectionRisk - riskReduction),
                missingTools: q.requiredTools.filter(t => !this.toolSystem.hasTool(t))
            };
        });

        const stats = {
            credits: this.economy.getCredits(),
            rep: this.reputation.reputation,
            heat: this.reputation.heat,
            level: this.reputation.getLevel(),
            totalQuests: this.questTracker.getQuestDefinitions().length
        };

        const callbacks = {
            onScrollUp: () => { this.scrollOffset = Math.max(0, this.scrollOffset - 1); this._showQuestList(); },
            onScrollDown: () => { this.scrollOffset++; this._showQuestList(); },
            onBack: () => this._goBack(),
            onDetail: (quest) => this._showQuestDetail(quest)
        };

        this.ui.showQuestList(displayQuests, completedIds, stats, this.scrollOffset, callbacks);
    }

    _showQuestDetail(quest) {
        const stats = {
            rewardMult: this.upgradeSystem.getRewardMultiplier(),
            hasTool: (id) => this.toolSystem.hasTool(id)
        };

        const callbacks = {
            onAccept: () => {
                if (!this.questTracker.acceptQuest(quest.id)) return;
                this.registry.get('systems').performanceTracker.startQuest();
                this.registry.events.emit('save-game');
                this._showActiveQuest();
            },
            onBackToList: () => {
                this.scrollOffset = 0;
                this._showQuestList();
            }
        };

        this.ui.showQuestDetail(quest, stats, callbacks);
    }

    _showActiveQuest() {
        const quest = this.questTracker.getActiveQuest();
        const targets = this.questTracker.getActiveTargets();

        const stats = {
            completedSteps: this.questTracker.getCompletedStepsCount(),
            totalSteps: this.questTracker.getTotalSteps(),
            completedStepIndex: this.questTracker.completedStepIndex
        };

        const callbacks = {
            onOpenTerminal: () => {
                this.cameras.main.fadeOut(200, 0, 0, 0);
                this.time.delayedCall(200, () => this.scene.start('TerminalScene'));
            },
            onAbandon: () => {
                this.questTracker.abandonQuest();
                this.reputation.addHeat(5);
                this.registry.events.emit('save-game');
                this._showQuestList();
            },
            onBack: () => this._goBack()
        };

        this.ui.showActiveQuest(quest, targets, stats, callbacks);
    }

    _goBack() {
        this.cameras.main.fadeOut(200, 0, 0, 0);
        this.time.delayedCall(200, () => {
            this.scene.start('DesktopScene');
        });
    }

    shutdown() {
        // Clean up UI elements to prevent leaks on scene restart
        if (this.ui) {
            this.ui.destroy();
        }
    }
}
