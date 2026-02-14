import Button from '../ui/Button.js';

/**
 * Handles all UI rendering for the Mission (Contracts) Scene.
 */
export default class MissionUI {
    constructor(scene) {
        this.scene = scene;
        this.uiElements = [];
    }

    create() {
        this.bg = this.scene.add.graphics();
        this.bg.fillStyle(0x050505, 0.98);
        this.bg.fillRect(10, 10, 780, 580);
        this.bg.lineStyle(2, 0x00ff00, 0.6);
        this.bg.strokeRect(10, 10, 780, 580);

        // Title bar
        this.bg.fillStyle(0x002200, 0.9);
        this.bg.fillRect(10, 10, 780, 28);

        this.scene.add.text(20, 14, '◆ DarkNet Contracts', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        });

        // Close button
        const closeBtn = this.scene.add.text(765, 14, '[X]', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#ff4444'
        }).setInteractive({ useHandCursor: true });

        closeBtn.on('pointerover', () => closeBtn.setColor('#ff8888'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#ff4444'));
        closeBtn.on('pointerdown', () => this.scene._goBack());
    }

    clear() {
        this.uiElements.forEach(el => {
            if (el && el.destroy) el.destroy();
        });
        this.uiElements = [];
    }

    showQuestList(quests, completedIds, stats, scrollOffset, callbacks) {
        this.clear();

        // Header with stats
        const headerBg = this.scene.add.graphics();
        headerBg.fillStyle(0x002200, 1);
        headerBg.fillRect(20, 35, 760, 24);
        this.uiElements.push(headerBg);

        const statsText = `💰 ${stats.credits}   ⭐ Rep: ${stats.rep}   🔥 Heat: ${stats.heat}%   📊 Lvl ${stats.level}`;
        this.creditsText = this.scene.add.text(400, 47, statsText, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#ffff00'
        }).setOrigin(0.5);
        this.uiElements.push(this.creditsText);

        const listHeader = this.scene.add.text(400, 75, `☠ Available Contracts (Level ${stats.level})`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '15px',
            color: '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(listHeader);

        if (quests.length === 0) {
            const noQuests = this.scene.add.text(400, 300, 'No contracts available.\nLevel up or complete existing quests.', {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '14px',
                color: '#888888',
                align: 'center'
            }).setOrigin(0.5);
            this.uiElements.push(noQuests);
        }

        // Quest cards
        const startY = 120;
        const cardHeight = 56;
        const maxVisible = 7;
        const visible = quests.slice(scrollOffset, scrollOffset + maxVisible);

        visible.forEach((quest, i) => {
            const y = startY + i * cardHeight;
            this._createQuestCard(quest, y, completedIds.includes(quest.id), callbacks);
        });

        // Scroll indicators
        if (scrollOffset > 0) {
            const upBtn = this.scene.add.text(750, 115, '▲', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
            }).setInteractive({ useHandCursor: true });
            upBtn.on('pointerdown', callbacks.onScrollUp);
            this.uiElements.push(upBtn);
        }
        if (scrollOffset + maxVisible < quests.length) {
            const downBtn = this.scene.add.text(750, startY + maxVisible * cardHeight, '▼', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
            }).setInteractive({ useHandCursor: true });
            downBtn.on('pointerdown', callbacks.onScrollDown);
            this.uiElements.push(downBtn);
        }

        // Completed count
        const completed = this.scene.add.text(400, 595, `Completed: ${completedIds.length} / ${stats.totalQuests}`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#888888'
        }).setOrigin(0.5);
        this.uiElements.push(completed);

        // Back button
        const backBtn = new Button(this.scene, 310, 615, '< Back to Desktop', callbacks.onBack, 180, 28);
        this.uiElements.push(backBtn);
    }

    _createQuestCard(quest, y, isCompleted, callbacks) {
        const cardBg = this.scene.add.graphics();
        cardBg.fillStyle(isCompleted ? 0x002200 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 700, 48);
        cardBg.lineStyle(1, isCompleted ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 700, 48);
        this.uiElements.push(cardBg);

        // Category badge
        const catColors = { network: '#00ccff', web: '#ff8800', database: '#ff00ff', corporate: '#ffff00', government: '#ff4444', military: '#ff0000' };
        const catColor = catColors[quest.category] || '#00ff00';
        const catLabel = this.scene.add.text(38, y + 4, quest.category.toUpperCase(), {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: catColor
        });
        this.uiElements.push(catLabel);

        // Quest name
        const nameText = this.scene.add.text(38, y + 17, quest.name, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: isCompleted ? '#006600' : '#00ff00'
        });
        this.uiElements.push(nameText);

        // Difficulty
        const stars = '★'.repeat(quest.difficulty) + '☆'.repeat(Math.max(0, 8 - quest.difficulty));
        const diffText = this.scene.add.text(38, y + 33, `${stars}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888800'
        });
        this.uiElements.push(diffText);

        const rewardText = this.scene.add.text(350, y + 6, `💰 ${quest.effectiveReward}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00cc00'
        });
        this.uiElements.push(rewardText);

        const stepsText = this.scene.add.text(350, y + 22, `📋 ${quest.steps.length} steps`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
        });
        this.uiElements.push(stepsText);

        const toolColor = quest.missingTools.length > 0 ? '#ff4444' : '#00ff00';
        const toolText = this.scene.add.text(350, y + 35, `🔧 ${quest.requiredTools.join(', ') || 'none'}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: toolColor
        });
        this.uiElements.push(toolText);

        const riskColor = quest.effectiveRisk >= 40 ? '#ff4444' : quest.effectiveRisk >= 20 ? '#ffaa00' : '#00ff00';
        const riskText = this.scene.add.text(500, y + 6, `Risk: ${quest.effectiveRisk}%`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: riskColor
        });
        this.uiElements.push(riskText);

        if (!isCompleted) {
            if (quest.missingTools.length > 0) {
                const lockText = this.scene.add.text(640, y + 12, '🔒 LOCKED', {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#ff4444'
                });
                this.uiElements.push(lockText);
            } else {
                const detailBtn = new Button(this.scene, 630, y + 8, 'DETAILS', () => {
                    callbacks.onDetail(quest);
                }, 90, 30);
                this.uiElements.push(detailBtn);
            }
        } else {
            const badgeText = this.scene.add.text(640, y + 15, '✓ DONE', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#006600'
            });
            this.uiElements.push(badgeText);
        }
    }

    showQuestDetail(quest, stats, callbacks) {
        this.clear();

        const title = this.scene.add.text(400, 50, quest.name, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(title);

        const catColors = { network: '#00ccff', web: '#ff8800', database: '#ff00ff', corporate: '#ffff00', government: '#ff4444', military: '#ff0000' };
        const catInfo = this.scene.add.text(400, 75, `[${quest.category.toUpperCase()}] ${'★'.repeat(quest.difficulty)}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: catColors[quest.category] || '#00ff00'
        }).setOrigin(0.5);
        this.uiElements.push(catInfo);

        const briefBg = this.scene.add.graphics();
        briefBg.fillStyle(0x001100, 0.6);
        briefBg.fillRect(40, 95, 720, 70);
        this.uiElements.push(briefBg);

        const briefing = this.scene.add.text(50, 100, quest.briefing, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00cc00',
            wordWrap: { width: 700 }
        });
        this.uiElements.push(briefing);

        const objTitle = this.scene.add.text(50, 175, '═══ OBJECTIVES ═══', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00aa00'
        });
        this.uiElements.push(objTitle);

        quest.steps.forEach((step, i) => {
            const stepText = this.scene.add.text(55, 198 + i * 22, `  ${i + 1}. ${step.description}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#00ff00'
            });
            this.uiElements.push(stepText);

            const cmdText = this.scene.add.text(450, 198 + i * 22, `[${step.command}]`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
            });
            this.uiElements.push(cmdText);
        });

        const rewardY = 210 + quest.steps.length * 22;
        const rewards = [
            `💰 Reward: ${Math.floor(quest.reward * stats.rewardMult)} credits`,
            `⭐ XP: +${quest.xpReward}`,
            `🏆 Rep: +${quest.repReward}`,
            `🔥 Risk: ${quest.detectionRisk}%`
        ];

        rewards.forEach((r, i) => {
            const rText = this.scene.add.text(55 + (i % 2) * 350, rewardY + Math.floor(i / 2) * 22, r, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#ffff00'
            });
            this.uiElements.push(rText);
        });

        // Tools
        const toolY = rewardY + 55;
        const toolTitle = this.scene.add.text(55, toolY, 'Required Tools:', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color: '#888888'
        });
        this.uiElements.push(toolTitle);

        quest.requiredTools.forEach((toolId, i) => {
            const hasTool = stats.hasTool(toolId);
            const icon = hasTool ? '✓' : '✗';
            const color = hasTool ? '#00ff00' : '#ff4444';
            const tText = this.scene.add.text(55 + i * 120, toolY + 20, `${icon} ${toolId}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color
            });
            this.uiElements.push(tText);
        });

        // Buttons
        const btnY = 520;
        const acceptBtn = new Button(this.scene, 230, btnY, '✓ ACCEPT CONTRACT', callbacks.onAccept, 200, 36);
        this.uiElements.push(acceptBtn);

        const listBtn = new Button(this.scene, 470, btnY, '< All Contracts', callbacks.onBackToList, 170, 36);
        this.uiElements.push(listBtn);
    }

    showActiveQuest(quest, targets, stats, callbacks) {
        this.clear();

        const title = this.scene.add.text(400, 50, `⚡ ${quest.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '18px', color: '#ffff00'
        }).setOrigin(0.5);
        this.uiElements.push(title);

        const progressText = this.scene.add.text(400, 75, `Progress: ${stats.completedSteps} / ${stats.totalSteps} steps`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00ccff'
        }).setOrigin(0.5);
        this.uiElements.push(progressText);

        const targetBg = this.scene.add.graphics();
        targetBg.fillStyle(0x001100, 0.6);
        targetBg.fillRect(40, 95, 720, 50);
        targetBg.lineStyle(1, 0x00ff00, 0.3);
        targetBg.strokeRect(40, 95, 720, 50);
        this.uiElements.push(targetBg);

        const targetTitle = this.scene.add.text(50, 100, 'TARGET INFORMATION:', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#888888'
        });
        this.uiElements.push(targetTitle);

        let targetInfo = '';
        for (const [key, value] of Object.entries(targets)) {
            targetInfo += `  ${key}: ${value}    `;
        }
        const targetData = this.scene.add.text(50, 118, targetInfo, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00ff00'
        });
        this.uiElements.push(targetData);

        const objTitle = this.scene.add.text(50, 160, '═══ OBJECTIVES ═══', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#00aa00'
        });
        this.uiElements.push(objTitle);

        quest.steps.forEach((step, i) => {
            const isDone = i <= stats.completedStepIndex;
            const isCurrent = i === stats.completedSteps;
            const icon = isDone ? '✓' : (isCurrent ? '→' : '○');
            const color = isDone ? '#006600' : (isCurrent ? '#ffff00' : '#888888');

            const stepText = this.scene.add.text(55, 185 + i * 28, `  ${icon} ${step.description}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px', color
            });
            this.uiElements.push(stepText);

            if (isCurrent) {
                const cmdHint = this.scene.add.text(55, 185 + i * 28 + 14, `    → ${step.command} ${step.resolvedArgs || ''}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#00ccff'
                });
                this.uiElements.push(cmdHint);
            }
        });

        const instrY = 200 + quest.steps.length * 28;
        const instrBg = this.scene.add.graphics();
        instrBg.fillStyle(0x111100, 0.5);
        instrBg.fillRect(40, instrY, 720, 35);
        this.uiElements.push(instrBg);

        const instr = this.scene.add.text(50, instrY + 5, '💡 Open the Terminal and execute the commands in order to complete this contract.', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#ffff00',
            wordWrap: { width: 700 }
        });
        this.uiElements.push(instr);

        const btnY = 535;
        const termBtn = new Button(this.scene, 200, btnY, '▶ Open Terminal', callbacks.onOpenTerminal, 170, 34);
        this.uiElements.push(termBtn);

        const abandonBtn = new Button(this.scene, 400, btnY, '✗ Abandon', callbacks.onAbandon, 130, 34);
        this.uiElements.push(abandonBtn);

        const backBtn = new Button(this.scene, 560, btnY, '< Desktop', callbacks.onBack, 120, 34);
        this.uiElements.push(backBtn);
    }
}
