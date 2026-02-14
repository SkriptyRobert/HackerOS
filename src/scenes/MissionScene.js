import Button from '../ui/Button.js';

/**
 * MissionScene v2 – DarkNet Contracts: quest briefing, acceptance, and status
 * No more auto-progress bars – player must complete steps in Terminal.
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
        this.emitter = systems.emitter;

        this.uiElements = [];
        this.scrollOffset = 0;

        this._createBackground();

        // If a quest is active, show its status
        if (this.questTracker.hasActiveQuest()) {
            this._showActiveQuest();
        } else {
            this._showQuestList();
        }
    }

    _createBackground() {
        this.bg = this.add.graphics();
        this.bg.fillStyle(0x050505, 0.98);
        this.bg.fillRect(10, 10, 780, 580);
        this.bg.lineStyle(2, 0x00ff00, 0.6);
        this.bg.strokeRect(10, 10, 780, 580);

        // Title bar
        this.bg.fillStyle(0x002200, 0.9);
        this.bg.fillRect(10, 10, 780, 28);

        this.add.text(20, 14, '◆ DarkNet Contracts', {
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
    }

    _clearUI() {
        this.uiElements.forEach(el => {
            if (el && el.destroy) el.destroy();
        });
        this.uiElements = [];
    }

    // ═══════════════════════════════════════════════════
    //  QUEST LIST VIEW
    // ═══════════════════════════════════════════════════

    _showQuestList() {
        this._clearUI();

        const playerLevel = this.reputation.getLevel();
        const quests = this.questTracker.getAvailableQuests(playerLevel);
        const completedIds = this.questTracker.getCompletedQuests();
        this.completedIds = completedIds; // Store for access in other methods if needed


        // Header with stats
        const headerBg = this.add.graphics();
        headerBg.fillStyle(0x002200, 1);
        headerBg.fillRect(20, 35, 760, 24);
        this.uiElements.push(headerBg);

        const statsText = `💰 ${this.economy.getCredits()}   ⭐ Rep: ${this.reputation.reputation}   🔥 Heat: ${this.reputation.heat}%   📊 Lvl ${this.reputation.getLevel()}`;
        this.creditsText = this.add.text(400, 47, statsText, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#ffff00'
        }).setOrigin(0.5);
        this.uiElements.push(this.creditsText);

        const listHeader = this.add.text(400, 75, `☠ Available Contracts (Level ${playerLevel})`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '15px',
            color: '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(listHeader);



        if (quests.length === 0) {
            const noQuests = this.add.text(400, 300, 'No contracts available.\nLevel up or complete existing quests.', {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '14px',
                color: '#888888',
                align: 'center'
            }).setOrigin(0.5);
            this.uiElements.push(noQuests);
        }

        // Quest cards
        // Increased startY to avoid overlap with header
        const startY = 120;
        const cardHeight = 56;
        const maxVisible = 7; // Reduced by 1 to fit screen
        const visible = quests.slice(this.scrollOffset, this.scrollOffset + maxVisible);

        visible.forEach((quest, i) => {
            const y = startY + i * cardHeight;
            this._createQuestCard(quest, y, this.completedIds.includes(quest.id));
        });

        // Scroll indicators
        if (this.scrollOffset > 0) {
            const upBtn = this.add.text(750, 115, '▲', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
            }).setInteractive({ useHandCursor: true });
            upBtn.on('pointerdown', () => { this.scrollOffset = Math.max(0, this.scrollOffset - 1); this._showQuestList(); });
            this.uiElements.push(upBtn);
        }
        if (this.scrollOffset + maxVisible < quests.length) {
            const downBtn = this.add.text(750, startY + maxVisible * cardHeight, '▼', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
            }).setInteractive({ useHandCursor: true });
            downBtn.on('pointerdown', () => { this.scrollOffset++; this._showQuestList(); });
            this.uiElements.push(downBtn);
        }

        // Completed count
        const completed = this.add.text(400, 595, `Completed: ${this.completedIds.length} / ${this.questTracker.getQuestDefinitions().length}`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#888888'
        }).setOrigin(0.5);
        this.uiElements.push(completed);

        // Back button
        const backBtn = new Button(this, 310, 615, '< Back to Desktop', () => this._goBack(), 180, 28);
        this.uiElements.push(backBtn);
    }

    _createSideJobCard(y, name, reward, risk) {
        // Deprecated - Side jobs are now regular repeatable quests
    }

    _updateCreditsDisplay() {
        if (this.creditsText && this.creditsText.active) {
            const statsText = `💰 ${this.economy.getCredits()}   ⭐ Rep: ${this.reputation.reputation}   🔥 Heat: ${this.reputation.heat}%   📊 Lvl ${this.reputation.getLevel()}`;
            this.creditsText.setText(statsText);
        }
    }



    _createQuestCard(quest, y, isCompleted) {
        const cardBg = this.add.graphics();
        cardBg.fillStyle(isCompleted ? 0x002200 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 700, 48);
        cardBg.lineStyle(1, isCompleted ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 700, 48);
        this.uiElements.push(cardBg);

        // Category badge
        const catColors = { network: '#00ccff', web: '#ff8800', database: '#ff00ff', corporate: '#ffff00', government: '#ff4444', military: '#ff0000' };
        const catColor = catColors[quest.category] || '#00ff00';
        const catLabel = this.add.text(38, y + 4, quest.category.toUpperCase(), {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: catColor
        });
        this.uiElements.push(catLabel);

        // Quest name
        const nameText = this.add.text(38, y + 17, quest.name, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: isCompleted ? '#006600' : '#00ff00'
        });
        this.uiElements.push(nameText);

        // Difficulty
        const stars = '★'.repeat(quest.difficulty) + '☆'.repeat(Math.max(0, 8 - quest.difficulty));
        const diffText = this.add.text(38, y + 33, `${stars}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888800'
        });
        this.uiElements.push(diffText);

        // Reward
        const rewardMult = this.upgradeSystem.getRewardMultiplier();
        const effectiveReward = Math.floor(quest.reward * rewardMult);
        const rewardText = this.add.text(350, y + 6, `💰 ${effectiveReward}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00cc00'
        });
        this.uiElements.push(rewardText);

        // Steps count
        const stepsText = this.add.text(350, y + 22, `📋 ${quest.steps.length} steps`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
        });
        this.uiElements.push(stepsText);

        // Tools required
        const missingTools = quest.requiredTools.filter(t => !this.toolSystem.hasTool(t));
        const toolColor = missingTools.length > 0 ? '#ff4444' : '#00ff00';
        const toolText = this.add.text(350, y + 35, `🔧 ${quest.requiredTools.join(', ') || 'none'}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: toolColor
        });
        this.uiElements.push(toolText);

        // Risk
        const riskReduction = this.upgradeSystem.getRiskReduction();
        const effectiveRisk = Math.max(2, quest.detectionRisk - riskReduction);
        const riskColor = effectiveRisk >= 40 ? '#ff4444' : effectiveRisk >= 20 ? '#ffaa00' : '#00ff00';
        const riskText = this.add.text(500, y + 6, `Risk: ${effectiveRisk}%`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: riskColor
        });
        this.uiElements.push(riskText);

        // Accept / Detail button
        if (!isCompleted) {
            if (missingTools.length > 0) {
                const lockText = this.add.text(640, y + 12, '🔒 LOCKED', {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#ff4444'
                });
                this.uiElements.push(lockText);
            } else {
                const detailBtn = new Button(this, 630, y + 8, 'DETAILS', () => {
                    this._showQuestDetail(quest);
                }, 90, 30);
                this.uiElements.push(detailBtn);
            }
        } else {
            const badgeText = this.add.text(640, y + 15, '✓ DONE', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#006600'
            });
            this.uiElements.push(badgeText);
        }
    }

    // ═══════════════════════════════════════════════════
    //  QUEST DETAIL VIEW
    // ═══════════════════════════════════════════════════

    _showQuestDetail(quest) {
        this._clearUI();

        // Header
        const title = this.add.text(400, 50, quest.name, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(title);

        // Category & difficulty
        const catColors = { network: '#00ccff', web: '#ff8800', database: '#ff00ff', corporate: '#ffff00', government: '#ff4444', military: '#ff0000' };
        const catInfo = this.add.text(400, 75, `[${quest.category.toUpperCase()}] ${'★'.repeat(quest.difficulty)}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: catColors[quest.category] || '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(catInfo);

        // Briefing
        const briefBg = this.add.graphics();
        briefBg.fillStyle(0x001100, 0.6);
        briefBg.fillRect(40, 95, 720, 70);
        this.uiElements.push(briefBg);

        const briefing = this.add.text(50, 100, quest.briefing, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00cc00',
            wordWrap: { width: 700 }
        });
        this.uiElements.push(briefing);

        // Objectives
        const objTitle = this.add.text(50, 175, '═══ OBJECTIVES ═══', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00aa00'
        });
        this.uiElements.push(objTitle);

        quest.steps.forEach((step, i) => {
            const stepText = this.add.text(55, 198 + i * 22, `  ${i + 1}. ${step.description}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00ff00'
            });
            this.uiElements.push(stepText);

            const cmdText = this.add.text(450, 198 + i * 22, `[${step.command}]`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
            });
            this.uiElements.push(cmdText);
        });

        // Reward info
        const rewardY = 210 + quest.steps.length * 22;
        const rewardMult = this.upgradeSystem.getRewardMultiplier();
        const rewards = [
            `💰 Reward: ${Math.floor(quest.reward * rewardMult)} credits`,
            `⭐ XP: +${quest.xpReward}`,
            `🏆 Rep: +${quest.repReward}`,
            `🔥 Risk: ${quest.detectionRisk}%`
        ];

        rewards.forEach((r, i) => {
            const rText = this.add.text(55 + (i % 2) * 350, rewardY + Math.floor(i / 2) * 22, r, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#ffff00'
            });
            this.uiElements.push(rText);
        });

        // Required tools
        const toolY = rewardY + 55;
        const toolTitle = this.add.text(55, toolY, 'Required Tools:', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#888888'
        });
        this.uiElements.push(toolTitle);

        quest.requiredTools.forEach((toolId, i) => {
            const hasTool = this.toolSystem.hasTool(toolId);
            const icon = hasTool ? '✓' : '✗';
            const color = hasTool ? '#00ff00' : '#ff4444';
            const tText = this.add.text(55 + i * 120, toolY + 20, `${icon} ${toolId}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color
            });
            this.uiElements.push(tText);
        });

        // Accept / Back buttons
        const btnY = 520;
        const acceptBtn = new Button(this, 230, btnY, '✓ ACCEPT CONTRACT', () => {
            this.questTracker.acceptQuest(quest.id);
            this._showActiveQuest();
        }, 200, 36);
        this.uiElements.push(acceptBtn);

        const listBtn = new Button(this, 470, btnY, '< All Contracts', () => {
            this.scrollOffset = 0;
            this._showQuestList();
        }, 170, 36);
        this.uiElements.push(listBtn);
    }

    // ═══════════════════════════════════════════════════
    //  ACTIVE QUEST VIEW
    // ═══════════════════════════════════════════════════

    _showActiveQuest() {
        this._clearUI();

        const quest = this.questTracker.getActiveQuest();
        const targets = this.questTracker.getActiveTargets();
        const completedSteps = this.questTracker.getCompletedStepsCount();
        const totalSteps = this.questTracker.getTotalSteps();

        // Header
        const title = this.add.text(400, 50, `⚡ ${quest.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#ffff00'
        }).setOrigin(0.5);
        this.uiElements.push(title);

        const progressText = this.add.text(400, 75, `Progress: ${completedSteps} / ${totalSteps} steps`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00ccff'
        }).setOrigin(0.5);
        this.uiElements.push(progressText);

        // Target info box
        const targetBg = this.add.graphics();
        targetBg.fillStyle(0x001100, 0.6);
        targetBg.fillRect(40, 95, 720, 50);
        targetBg.lineStyle(1, 0x00ff00, 0.3);
        targetBg.strokeRect(40, 95, 720, 50);
        this.uiElements.push(targetBg);

        const targetTitle = this.add.text(50, 100, 'TARGET INFORMATION:', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#888888'
        });
        this.uiElements.push(targetTitle);

        let targetInfo = '';
        for (const [key, value] of Object.entries(targets)) {
            targetInfo += `  ${key}: ${value}    `;
        }
        const targetData = this.add.text(50, 118, targetInfo, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00ff00'
        });
        this.uiElements.push(targetData);

        // Step checklist
        const objTitle = this.add.text(50, 160, '═══ OBJECTIVES ═══', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00aa00'
        });
        this.uiElements.push(objTitle);

        quest.steps.forEach((step, i) => {
            const isDone = i <= this.questTracker.completedStepIndex;
            const isCurrent = i === completedSteps;
            const icon = isDone ? '✓' : (isCurrent ? '→' : '○');
            const color = isDone ? '#006600' : (isCurrent ? '#ffff00' : '#888888');

            const stepText = this.add.text(55, 185 + i * 28, `  ${icon} ${step.description}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color
            });
            this.uiElements.push(stepText);

            if (isCurrent) {
                const cmdHint = this.add.text(55, 185 + i * 28 + 14, `    → ${step.command} ${step.resolvedArgs || ''}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#00ccff'
                });
                this.uiElements.push(cmdHint);
            }
        });

        // Instructions
        const instrY = 200 + quest.steps.length * 28;
        const instrBg = this.add.graphics();
        instrBg.fillStyle(0x111100, 0.5);
        instrBg.fillRect(40, instrY, 720, 35);
        this.uiElements.push(instrBg);

        const instr = this.add.text(50, instrY + 5, '💡 Open the Terminal and execute the commands in order to complete this contract.', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#ffff00',
            wordWrap: { width: 700 }
        });
        this.uiElements.push(instr);

        // Buttons
        const btnY = 535;
        const termBtn = new Button(this, 200, btnY, '▶ Open Terminal', () => {
            this.cameras.main.fadeOut(200, 0, 0, 0);
            this.time.delayedCall(200, () => this.scene.start('TerminalScene'));
        }, 170, 34);
        this.uiElements.push(termBtn);

        const abandonBtn = new Button(this, 400, btnY, '✗ Abandon', () => {
            this.questTracker.abandonQuest();
            this.reputation.addHeat(5);
            this._showQuestList();
        }, 130, 34);
        this.uiElements.push(abandonBtn);

        const backBtn = new Button(this, 560, btnY, '< Desktop', () => this._goBack(), 120, 34);
        this.uiElements.push(backBtn);
    }

    _goBack() {
        this.cameras.main.fadeOut(200, 0, 0, 0);
        this.time.delayedCall(200, () => {
            this.scene.start('DesktopScene');
        });
    }

    shutdown() {
        this._clearUI();
    }
}
