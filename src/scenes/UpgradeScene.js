import Button from '../ui/Button.js';

/**
 * UpgradeScene v2 – Hardware upgrades + Software (Tools) shop
 */
export default class UpgradeScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UpgradeScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a0a');
        this.cameras.main.fadeIn(300);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.reputation = systems.reputation;
        this.upgradeSystem = systems.upgrades;
        this.toolSystem = systems.tools;
        this.emitter = systems.emitter;

        this.uiElements = [];
        this.buyButtons = [];
        this.activeTab = 'hardware'; // 'hardware' | 'security' | 'software'
        this.scrollOffset = 0;

        this._createBackground();
        this._createTabs();
        this._renderTab();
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

        this.add.text(20, 14, '▲ System Upgrades', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        });

        // Credits display
        this.creditsText = this.add.text(400, 14, `💰 ${this.economy.getCredits()}`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#ffff00'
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

    _createTabs() {
        const tabs = [
            { id: 'hardware', label: '⚙ Hardware', x: 80 },
            { id: 'security', label: '🛡 Security', x: 240 },
            { id: 'software', label: '🔧 Software', x: 400 }
        ];

        this.tabButtons = [];

        tabs.forEach(tab => {
            const isActive = tab.id === this.activeTab;
            const bg = this.add.graphics();
            bg.fillStyle(isActive ? 0x003300 : 0x111111, 1);
            bg.fillRect(tab.x - 60, 42, 120, 24);
            bg.lineStyle(1, isActive ? 0x00ff00 : 0x333333, 1);
            bg.strokeRect(tab.x - 60, 42, 120, 24);

            const text = this.add.text(tab.x, 49, tab.label, {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '11px',
                color: isActive ? '#00ff00' : '#888888'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            text.on('pointerdown', () => {
                this.activeTab = tab.id;
                this.scrollOffset = 0;
                this._destroyTabs();
                this._createTabs();
                this._renderTab();
            });

            this.tabButtons.push(bg, text);
        });
    }

    _destroyTabs() {
        this.tabButtons.forEach(el => el.destroy());
        this.tabButtons = [];
    }

    _clearUI() {
        this.uiElements.forEach(el => {
            if (el && el.destroy) el.destroy();
        });
        this.uiElements = [];
        this.buyButtons = [];
    }

    _renderTab() {
        this._clearUI();

        if (this.activeTab === 'hardware') {
            this._renderUpgradeCategory('hardware');
        } else if (this.activeTab === 'security') {
            this._renderUpgradeCategory('security');
        } else if (this.activeTab === 'software') {
            this._renderSoftwareShop();
        }

        // Back button
        const backBtn = new Button(this, 310, 560, '< Back to Desktop', () => this._goBack(), 180, 28);
        this.uiElements.push(backBtn);
    }

    // ═══════════════════════════════════════════════════
    //  HARDWARE & SECURITY UPGRADES
    // ═══════════════════════════════════════════════════

    _renderUpgradeCategory(category) {
        const upgrades = this.upgradeSystem.getUpgradesByCategory(category);

        // Also include "passive" upgrades in security tab
        if (category === 'security') {
            const passiveUpgrades = this.upgradeSystem.getUpgradesByCategory('passive');
            upgrades.push(...passiveUpgrades);
        }

        const startY = 75;
        const cardHeight = 62;

        upgrades.forEach((upgrade, i) => {
            const y = startY + i * cardHeight;
            this._createUpgradeCard(upgrade.id, upgrade, y);
        });
    }

    _createUpgradeCard(id, upgrade, y) {
        const cost = this.upgradeSystem.getUpgradeCost(id);
        const isMaxed = upgrade.level >= upgrade.maxLevel;
        const canAfford = this.economy.getCredits() >= cost;

        // Card background
        const cardBg = this.add.graphics();
        cardBg.fillStyle(isMaxed ? 0x002200 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 740, 55);
        cardBg.lineStyle(1, isMaxed ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 740, 55);
        this.uiElements.push(cardBg);

        // Icon + name
        const nameText = this.add.text(40, y + 5, `${upgrade.icon} ${upgrade.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '14px',
            color: isMaxed ? '#006600' : '#00ff00'
        });
        this.uiElements.push(nameText);

        // Description
        const descText = this.add.text(40, y + 24, upgrade.description, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
        });
        this.uiElements.push(descText);

        // Level bar
        const barWidth = 120;
        const barX = 400;
        const barY = y + 10;
        const barBg = this.add.graphics();
        barBg.fillStyle(0x333333, 1);
        barBg.fillRect(barX, barY, barWidth, 12);
        const fillWidth = (upgrade.level / upgrade.maxLevel) * barWidth;
        barBg.fillStyle(isMaxed ? 0x006600 : 0x00ff00, 1);
        barBg.fillRect(barX, barY, fillWidth, 12);
        barBg.lineStyle(1, 0x00ff00, 0.3);
        barBg.strokeRect(barX, barY, barWidth, 12);
        this.uiElements.push(barBg);

        const levelText = this.add.text(barX + barWidth / 2, barY + 1, `${upgrade.level}/${upgrade.maxLevel}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: '#ffffff'
        }).setOrigin(0.5, 0);
        this.uiElements.push(levelText);

        // Category label
        const catLabel = this.add.text(400, y + 35, upgrade.category.toUpperCase(), {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '8px', color: '#555555'
        });
        this.uiElements.push(catLabel);

        // Cost / Buy button
        if (isMaxed) {
            const maxText = this.add.text(670, y + 15, 'MAXED', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#006600'
            });
            this.uiElements.push(maxText);
        } else {
            const costText = this.add.text(570, y + 8, `💰 ${cost}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px',
                color: canAfford ? '#ffff00' : '#ff4444'
            });
            this.uiElements.push(costText);

            const buyBtn = new Button(this, 660, y + 10, 'BUY', () => {
                if (this.upgradeSystem.purchaseUpgrade(id, this.economy)) {
                    this._playUpgradeSound();
                    this._updateCreditsDisplay();
                    this._renderTab();
                    this._autoSave();
                }
            }, 80, 32);
            this.uiElements.push(buyBtn);
            this.buyButtons.push({ btn: buyBtn, id });
        }
    }

    // ═══════════════════════════════════════════════════
    //  SOFTWARE TOOLS SHOP
    // ═══════════════════════════════════════════════════

    _renderSoftwareShop() {
        const playerLevel = this.reputation.getLevel();
        const allTools = this.toolSystem.getAllToolIds();
        const startY = 75;
        const cardHeight = 55;

        allTools.forEach((toolId, i) => {
            const tool = this.toolSystem.tools[toolId];
            const y = startY + i * cardHeight;

            if (y + cardHeight > 550) return; // Prevent overflow

            // Check visibility
            const isVisible = tool.unlockLevel <= playerLevel || tool.installed;
            if (!isVisible) {
                // Show locked placeholder
                const lockedBg = this.add.graphics();
                lockedBg.fillStyle(0x0a0a0a, 0.5);
                lockedBg.fillRect(30, y, 740, 48);
                lockedBg.lineStyle(1, 0x333333, 0.3);
                lockedBg.strokeRect(30, y, 740, 48);
                this.uiElements.push(lockedBg);

                const lockText = this.add.text(400, y + 18, `🔒 Unlocks at Level ${tool.unlockLevel}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#555555'
                }).setOrigin(0.5);
                this.uiElements.push(lockText);
                return;
            }

            this._createToolCard(toolId, tool, y);
        });
    }

    _createToolCard(toolId, tool, y) {
        const isInstalled = tool.installed;
        const canUpgrade = isInstalled && tool.version < tool.maxVersion;
        const installCost = this.toolSystem.getInstallCost(toolId);
        const upgradeCost = this.toolSystem.getUpgradeCost(toolId);

        // Card background
        const cardBg = this.add.graphics();
        cardBg.fillStyle(isInstalled ? 0x001a00 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 740, 48);
        cardBg.lineStyle(1, isInstalled ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 740, 48);
        this.uiElements.push(cardBg);

        // Icon + name
        const nameText = this.add.text(40, y + 4, `${tool.icon} ${tool.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px',
            color: isInstalled ? '#00ff00' : '#888888'
        });
        this.uiElements.push(nameText);

        // Description
        const descText = this.add.text(40, y + 22, `${tool.description}  [${tool.command}]`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: '#666666'
        });
        this.uiElements.push(descText);

        // Version / status
        if (isInstalled) {
            const verText = this.add.text(420, y + 6, `v${tool.version}/${tool.maxVersion}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#00cc00'
            });
            this.uiElements.push(verText);

            // Upgrade / Sell buttons
            if (canUpgrade) {
                const costText = this.add.text(500, y + 6, `💰 ${upgradeCost}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px',
                    color: this.economy.getCredits() >= upgradeCost ? '#ffff00' : '#ff4444'
                });
                this.uiElements.push(costText);

                const upBtn = new Button(this, 590, y + 6, 'UPGRADE', () => {
                    if (this.toolSystem.upgradeTool(toolId, this.economy)) {
                        this._playUpgradeSound();
                        this._updateCreditsDisplay();
                        this._renderTab();
                        this._autoSave();
                    }
                }, 80, 24);
                this.uiElements.push(upBtn);
            } else {
                const maxText = this.add.text(590, y + 10, 'MAXED', {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#006600'
                });
                this.uiElements.push(maxText);
            }

            // SELL Button (Refund 50%)
            // Only allow selling if not a starter tool (cost > 0) or if we want to allow selling everything?
            // Let's allow selling non-free tools.
            if (tool.baseCost > 0) {
                const sellBtn = new Button(this, 690, y + 6, 'SELL', () => {
                    this.toolSystem.uninstallTool(toolId, this.economy);
                    this._playSellSound(); // Reuse or new sound
                    this._updateCreditsDisplay();
                    this._renderTab();
                    this._autoSave();
                }, 60, 24);
                // Style sell button differently
                sellBtn.label.setColor('#ffaa00');
                this.uiElements.push(sellBtn);
            }

        } else {
            // Install button
            const costText = this.add.text(550, y + 6, `💰 ${installCost}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px',
                color: this.economy.getCredits() >= installCost ? '#ffff00' : '#ff4444'
            });
            this.uiElements.push(costText);

            const installBtn = new Button(this, 660, y + 6, 'INSTALL', () => {
                if (this.toolSystem.installTool(toolId, this.economy)) {
                    this._playUpgradeSound();
                    this._updateCreditsDisplay();
                    this._renderTab();
                    this._autoSave();
                }
            }, 90, 30);
            this.uiElements.push(installBtn);
        }
    }

    _playSellSound() {
        // Simple "cha-ching" or different pitch
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = 880;
            osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1);
            gain.gain.value = 0.1;
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        } catch (e) { }
    }

    _updateCreditsDisplay() {
        if (this.creditsText && this.creditsText.active) {
            this.creditsText.setText(`💰 ${this.economy.getCredits()}`);
        }
    }

    _playUpgradeSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'square';
            osc.frequency.value = 440;
            osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
            gain.gain.value = 0.08;
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.2);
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
        this._clearUI();
    }
}
