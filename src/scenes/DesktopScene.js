import NPCPanel from '../ui/NPCPanel.js';
import { addBackdrop } from '../ui/SceneBackdrop.js';

/**
 * DesktopScene v2 – main hub with icons, quest indicator, threat alerts,
 * passive income ticker, and status bar.
 */
export default class DesktopScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DesktopScene' });
        this._updateStatusBar = this._updateStatusBar.bind(this);
        this._checkLevelUp = this._checkLevelUp.bind(this);
        this._checkHeatBust = this._checkHeatBust.bind(this);
        this._onThreatDetected = this._onThreatDetected.bind(this);
        this._onThreatAutoBlocked = this._onThreatAutoBlocked.bind(this);
        this._onThreatDamage = this._onThreatDamage.bind(this);
        this._onQuestCompleted = this._onQuestCompleted.bind(this);
        this._onNpcMessage = this._onNpcMessage.bind(this);
    }

    create() {
        // Background
        this.cameras.main.setBackgroundColor('#05070a');
        this.cameras.main.fadeIn(400);
        addBackdrop(this, 'bg_desktop', 0.40);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.upgrades = systems.upgrades;
        this.questTracker = systems.questTracker;
        this.defenseSystem = systems.defense;
        this.toolSystem = systems.tools;
        this.npcSystem = systems.npcSystem;
        this.loot = systems.loot;
        this.emitter = systems.emitter;

        this._createScanlines();
        this._createStatusBar();
        this._createIcons();
        this._createClock();
        this._createQuestIndicator();
        this._createNPCPanel();
        this.add.text(400, 70, 'WORKSTATION / ONLINE', {fontFamily:'monospace',fontSize:'16px',color:'#b8f5db'}).setOrigin(0.5).setDepth(92);

        // Listen for system events
        this.emitter.on('credits-changed', this._updateStatusBar);
        this.emitter.on('heat-changed', this._updateStatusBar);
        this.emitter.on('reputation-changed', this._updateStatusBar);
        this.emitter.on('xp-changed', this._updateStatusBar);
        this.emitter.on('level-up', this._checkLevelUp);
        this.emitter.on('heat-bust', this._checkHeatBust);
        this.emitter.on('threat-detected', this._onThreatDetected);
        this.emitter.on('threat-auto-blocked', this._onThreatAutoBlocked);
        this.emitter.on('threat-damage', this._onThreatDamage);
        this.emitter.on('quest-completed', this._onQuestCompleted);

        // NPC message notification (bound method for proper cleanup)
        this.emitter.on('npc-message', this._onNpcMessage);

        // Register shutdown handler so event listeners get cleaned up on scene switch
        this.events.once('shutdown', this.shutdown, this);

        this._updateStatusBar();

        // Check if game was reset due to corruption
        if (window.HackerOS_ResetReason) {
            this.time.delayedCall(1000, () => {
                this._showNotification(`⚠ SAVE RESET: ${window.HackerOS_ResetReason}`, '#ff0000');
                // Clear it so it doesn't show on every scene switch
                window.HackerOS_ResetReason = null;
            });
        }

        // Passive income tick + threat check (every 10s)
        this.time.addEvent({
            delay: 10000,
            loop: true,
            callback: () => {
                if (!this.scene.isActive()) return;
                // Passive income
                const botnetLevel = this.upgrades.upgrades.botnet.level;
                const earned = this.economy.tickPassiveIncome(botnetLevel);
                if (earned > 0) {
                    this._showNotification(`🤖 Botnet: +${earned} credits`, '#00ccff');
                    this.registry.events.emit('save-game');
                }
                // Threat check
                this.defenseSystem.checkForThreats(
                    this.reputation.reputation,
                    this.reputation.heat,
                    this.upgrades
                );
                // Check expired threats
                const expired = this.defenseSystem.checkExpiredThreats(this.economy, this.reputation);
                expired.forEach(t => {
                    this._showNotification(`${t.icon} ${t.failMessage}`, '#ff4444');
                });
            }
        });
    }

    _onThreatDetected(threat) {
        if (!this.scene.isActive()) return;
        this._showNotification(`${threat.icon} ${threat.description}\n→ Open Terminal to counter!`, '#ff4444');
    }

    _onThreatAutoBlocked(data) {
        if (!this.scene.isActive()) return;
        this._showNotification(`🛡 ${data.message}`, '#00ff00');
        this.registry.events.emit('save-game');
    }

    _onThreatDamage(data) {
        if (!this.scene.isActive()) return;
        this._showNotification(`${data.threat.icon} ${data.message}`, '#ff4444');
        this.registry.events.emit('save-game');
    }

    _onQuestCompleted(result) {
        if (!this.scene.isActive()) return;
        this._showNotification(`✓ Quest Complete: ${result.questName} (+${result.reward}💰)`, '#00ff00');
        this._updateQuestIndicator();
    }

    _createScanlines() {
        const { width, height } = this.cameras.main;
        const g = this.add.graphics();
        for (let y = 0; y < height; y += 3) {
            g.fillStyle(0x000000, 0.035);
            g.fillRect(0, y, width, 1);
        }
        g.setDepth(100);
    }

    _createStatusBar() {
        const barBg = this.add.graphics();
        barBg.fillStyle(0x001100, 0.9);
        barBg.fillRect(0, 0, 800, 32);
        barBg.lineStyle(1, 0x00ff00, 0.3);
        barBg.lineBetween(0, 32, 800, 32);
        barBg.setDepth(90);

        this.statusText = this.add.text(10, 7, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        }).setDepth(91);

        // XP Progress Bar Background
        this.xpBarBg = this.add.graphics().setDepth(91);
        this.xpBarBg.fillStyle(0x003300, 0.5);
        this.xpBarBg.fillRect(580, 10, 120, 12);
        this.xpBarBg.lineStyle(1, 0x00ff00, 0.3);
        this.xpBarBg.strokeRect(580, 10, 120, 12);

        // XP Progress Bar Fill
        this.xpBarFill = this.add.graphics().setDepth(92);
    }

    _updateStatusBar() {
        if (!this.scene.isActive()) return;
        if (!this.statusText || !this.statusText.active) return;

        const credits = this.economy.getCredits();
        const rep = this.reputation.reputation;
        const heat = this.reputation.heat;
        const level = this.reputation.getLevel();
        const xp = this.reputation.xp;
        const xpNext = this.reputation.xpToNext;

        this.statusText.setText(
            `💰 ${credits}  ⭐ Rep: ${rep}  🔥 Heat: ${heat}%  📊 Lvl ${level}`
        );

        // Update XP Bar Graphics
        this.xpBarFill.clear();
        const progress = Math.min(1, xp / xpNext);
        if (progress > 0) {
            this.xpBarFill.fillStyle(0x00ccff, 0.8);
            this.xpBarFill.fillRect(581, 11, Math.floor(118 * progress), 10);

            // Subtle glow effect
            this.xpBarFill.fillStyle(0x00ffff, 0.3);
            this.xpBarFill.fillRect(581 + Math.floor(118 * progress) - 2, 11, 2, 10);
        }

        // Update quest indicator color/text
        this._updateQuestIndicator();
        this._updateLootBadge();
    }

    _updateLootBadge() {
        if (!this.lootBadge || !this.loot) return;
        const n = this.loot.getCount();
        if (n > 0) {
            this.lootBadge.setText(` ${n} `).setVisible(true);
        } else {
            this.lootBadge.setVisible(false);
        }
    }

    _createIcons() {
        const iconData = [
            { x: 130, y: 200, iconKey: 'icon_terminal', label: 'Terminal', scene: 'TerminalScene' },
            { x: 310, y: 200, iconKey: 'icon_upgrade', label: 'TechForge', scene: 'UpgradeScene' },
            { x: 490, y: 200, iconKey: 'icon_mission', label: 'ShadowLink', scene: 'MissionScene' },
            { x: 670, y: 200, iconKey: 'icon_messenger', label: 'Messenger', scene: 'MessengerScene' },
            { x: 220, y: 370, iconKey: 'icon_market', label: 'Dark Market', scene: 'MarketScene' },
            { x: 400, y: 370, iconKey: 'icon_loot', label: 'Loot Stash', scene: 'MarketScene' },
            { x: 580, y: 370, iconKey: 'icon_netmap', label: 'Net Probe', scene: 'TerminalScene', autoProbe: true },
        ];

        iconData.forEach(data => {
            this._createIcon(data.x, data.y, data.iconKey, data.label, data.scene, data.autoProbe);
        });

        // Messenger notification badge
        this.lootBadge = this.add.text(440, 330, '', {
            fontFamily: '"Courier New", monospace',
            fontSize: '12px',
            color: '#111111',
            backgroundColor: '#ffcc00',
            padding: { x: 4, y: 2 }
        }).setDepth(50).setVisible(false);
        this._updateLootBadge();

        this.messengerBadge = this.add.text(710, 160, '', {
            fontFamily: '"Courier New", monospace',
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#ff0000',
            padding: { x: 4, y: 2 }
        }).setDepth(50).setVisible(false);
        this._updateMessengerBadge();

        // Contracts notification badge
        this.contractsBadge = this.add.text(530, 160, '', {
            fontFamily: '"Courier New", monospace',
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#ff8800',
            padding: { x: 4, y: 2 }
        }).setDepth(50).setVisible(false);
        this._updateContractsBadge();
    }

    _createIcon(x, y, iconKey, label, sceneKey, autoProbe = false) {
        const container = this.add.container(x, y);

        const box = this.add.graphics();
        box.fillStyle(0x0a0a0a, 0.8);
        box.fillRect(-40, -40, 80, 80);
        box.lineStyle(2, 0x00ff00, 0.6);
        box.strokeRect(-40, -40, 80, 80);
        container.add(box);

        const symbols = {icon_terminal: '>_', icon_upgrade: 'PC', icon_mission: 'WEB', icon_messenger: 'MAIL'};
        const iconImg = symbols[iconKey] ? this.add.text(0, -8, symbols[iconKey], {fontFamily:'monospace',fontSize:'22px',color:'#65e4af'}).setOrigin(0.5) : this.add.image(0, -8, iconKey);
        if (!symbols[iconKey]) iconImg.setDisplaySize(52, 52);
        container.add(iconImg);

        const labelText = this.add.text(0, 55, label, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#a0efc9',
            align: 'center'
        }).setOrigin(0.5);
        container.add(labelText);

        const hitZone = this.add.zone(0, 0, 80, 80).setInteractive({ useHandCursor: true });
        container.add(hitZone);

        hitZone.on('pointerover', () => {
            box.clear();
            box.fillStyle(0x002200, 0.9);
            box.fillRect(-40, -40, 80, 80);
            box.lineStyle(2, 0x33ff33, 1);
            box.strokeRect(-40, -40, 80, 80);
            if (!symbols[iconKey]) iconImg.setDisplaySize(58, 58);
            labelText.setColor('#33ff33');
        });

        hitZone.on('pointerout', () => {
            box.clear();
            box.fillStyle(0x0a0a0a, 0.8);
            box.fillRect(-40, -40, 80, 80);
            box.lineStyle(2, 0x00ff00, 0.6);
            box.strokeRect(-40, -40, 80, 80);
            if (!symbols[iconKey]) iconImg.setDisplaySize(52, 52);
            labelText.setColor('#a0efc9');
        });

        hitZone.on('pointerdown', () => {
            if (autoProbe) this.registry.set('autoProbe', true);
            this.scene.start(sceneKey);
        });
    }

    _createQuestIndicator() {
        // Bottom panel for quest info
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x001100, 0.7);
        panelBg.fillRect(0, 530, 800, 70);
        panelBg.lineStyle(1, 0x00ff00, 0.2);
        panelBg.lineBetween(0, 530, 800, 530);
        panelBg.setDepth(80);

        this.questIndicatorText = this.add.text(15, 540, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#00ccff'
        }).setDepth(81);

        this.questStepText = this.add.text(15, 560, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: '#888888'
        }).setDepth(81);

        // Passive income indicator
        this.incomeText = this.add.text(600, 540, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: '#00cc00'
        }).setDepth(81);

        // Threat indicator
        this.threatIndicator = this.add.text(600, 558, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: '#ff4444'
        }).setDepth(81);

        this._updateQuestIndicator();
    }

    _createNPCPanel() {
        // Position NPC panel just off the left edge initially, it manages its start pos
        // We'll pass target fully deployed x,y coords
        this.npcPanel = new NPCPanel(this, 10, 85);
        this.npcPanel.create();
        this._updateNPCPanel();

        // Intel Toggle Button
        const toggleBtn = this.add.container(25, 55).setDepth(110);

        const btnBox = this.add.graphics();
        btnBox.fillStyle(0x0a0a0a, 0.9);
        btnBox.fillRect(-15, -15, 30, 30);
        btnBox.lineStyle(1, 0x00ff00, 0.6);
        btnBox.strokeRect(-15, -15, 30, 30);
        toggleBtn.add(btnBox);

        const btnImg = this.add.image(0, 0, 'icon_intel').setScale(0.35);
        toggleBtn.add(btnImg);

        const btnZone = this.add.zone(0, 0, 30, 30).setInteractive({ useHandCursor: true });
        toggleBtn.add(btnZone);

        btnZone.on('pointerover', () => {
            btnBox.clear();
            btnBox.fillStyle(0x002200, 1);
            btnBox.fillRect(-15, -15, 30, 30);
            btnBox.lineStyle(1, 0x33ff33, 1);
            btnBox.strokeRect(-15, -15, 30, 30);
            btnImg.setScale(0.42);
        });

        btnZone.on('pointerout', () => {
            btnBox.clear();
            btnBox.fillStyle(0x0a0a0a, 0.9);
            btnBox.fillRect(-15, -15, 30, 30);
            btnBox.lineStyle(1, 0x00ff00, 0.6);
            btnBox.strokeRect(-15, -15, 30, 30);
            btnImg.setScale(0.35);
        });

        btnZone.on('pointerdown', () => {
            this.npcPanel.toggleVisibility();
        });
    }

    _updateNPCPanel() {
        if (!this.npcPanel) return;

        const activeQuest = this.questTracker.getActiveQuest();
        if (activeQuest) {
            const handle = this.npcSystem.getNPCHandleForQuest(activeQuest.category);
            const npc = this.npcSystem.getNPC(handle);
            const targets = this.questTracker.getActiveTargets();
            const step = this.questTracker.getCurrentStep();
            const done = this.questTracker.getCompletedStepsCount();
            const total = this.questTracker.getTotalSteps();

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

    _updateQuestIndicator() {
        if (!this.scene.isActive()) return;
        if (!this.questIndicatorText || !this.questIndicatorText.active) return;

        if (this.questTracker.hasActiveQuest()) {
            const q = this.questTracker.getActiveQuest();
            const done = this.questTracker.getCompletedStepsCount();
            const total = this.questTracker.getTotalSteps();
            const step = this.questTracker.getCurrentStep();

            this.questIndicatorText.setText(`⚡ ${q.name}  [${done}/${total}]`);
            if (step) {
                this.questStepText.setText(`  → ${step.description}`);
            } else {
                this.questStepText.setText('  → All steps complete!');
            }
        } else {
            this.questIndicatorText.setText('📋 No active quest – visit DarkNet Contracts');
            this.questStepText.setText('');
        }

        this._updateNPCPanel();
        // Passive income
        const implants = this.economy.implantedTargets;
        if (implants > 0) {
            const rate = this.economy.passiveIncomeRate;
            this.incomeText.setText(`🤖 Botnet: ${implants} nodes (+${rate}/min)`);
        } else {
            this.incomeText.setText('');
        }

        // Active threat
        if (this.defenseSystem.hasActiveThreat()) {
            const threat = this.defenseSystem.getActiveThreat();
            const remaining = Math.ceil(this.defenseSystem.getRemainingTime() / 1000);
            this.threatIndicator.setText(`${threat.icon} THREAT: ${threat.name} (${remaining}s)`);
        } else {
            this.threatIndicator.setText('');
        }
    }

    _createClock() {
        this.clockText = this.add.text(720, 7, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#a0efc9'
        }).setDepth(91);

        this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => {
                if (!this.clockText || !this.clockText.active) return;
                const d = new Date();
                this.clockText.setText(
                    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
                );
            }
        });
    }

    _checkLevelUp(level) {
        this._showNotification(`🎉 LEVEL UP! You are now Level ${level}`, '#ffff00');
    }

    _checkHeatBust() {
        const credits = this.economy.getCredits();
        const rep = this.reputation.reputation;
        this._showNotification(
            `🚨 BUSTED! Heat maxed out!\n` +
            `  -20 reputation (now ${rep})\n` +
            `  Heat reset to 30%\n` +
            `  Stay low or upgrade your proxy/firewall!`,
            '#ff4444'
        );
        this._updateStatusBar();
        this.registry.events.emit('save-game');
    }

    _showNotification(message, color = '#ffff00') {
        if (!this.scene.isActive()) return;

        const notif = this.add.text(400, 500, message, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: color,
            backgroundColor: '#1a1a00',
            padding: { x: 12, y: 6 },
            wordWrap: { width: 700 }
        }).setOrigin(0.5).setDepth(95);

        this.tweens.add({
            targets: notif,
            y: 450,
            alpha: 0,
            duration: 4000,
            ease: 'Power2',
            onComplete: () => {
                if (notif && notif.active) notif.destroy();
            }
        });
    }

    _updateMessengerBadge() {
        if (!this.messengerBadge || !this.npcSystem) return;
        const count = this.npcSystem.getUnreadCount();
        if (count > 0) {
            this.messengerBadge.setText(` ${count} `).setVisible(true);
        } else {
            this.messengerBadge.setVisible(false);
        }
    }

    _updateContractsBadge() {
        if (!this.contractsBadge || !this.questTracker) return;
        if (this.questTracker.hasActiveQuest()) {
            this.contractsBadge.setVisible(false);
            return;
        }
        const level = this.reputation.getLevel();
        const available = this.questTracker.getAvailableQuests(level);
        const completed = this.questTracker.getCompletedQuests();
        const newQuests = available.filter(q => !completed.includes(q.id)).length;
        if (newQuests > 0) {
            this.contractsBadge.setText(` ${newQuests} `).setVisible(true);
        } else {
            this.contractsBadge.setVisible(false);
        }
    }

    _onNpcMessage(data) {
        if (!this.scene.isActive()) return;
        this._showNotification(`💬 ${data.handle}: ${data.text}`, data.color || '#00ff00');
        this._updateMessengerBadge();
    }

    shutdown() {
        if (this.emitter) {
            this.emitter.off('credits-changed', this._updateStatusBar);
            this.emitter.off('heat-changed', this._updateStatusBar);
            this.emitter.off('reputation-changed', this._updateStatusBar);
            this.emitter.off('xp-changed', this._updateStatusBar);
            this.emitter.off('level-up', this._checkLevelUp);
            this.emitter.off('heat-bust', this._checkHeatBust);
            this.emitter.off('threat-detected', this._onThreatDetected);
            this.emitter.off('threat-auto-blocked', this._onThreatAutoBlocked);
            this.emitter.off('threat-damage', this._onThreatDamage);
            this.emitter.off('quest-completed', this._onQuestCompleted);
            this.emitter.off('npc-message', this._onNpcMessage);
        }
    }
}
