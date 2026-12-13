import Button from './Button.js';
import { addBackdrop } from './SceneBackdrop.js';

/**
 * Handles all UI rendering for the Upgrade Shop.
 */
export default class UpgradeUI {
    constructor(scene) {
        this.scene = scene;
        this.uiElements = [];
        this.tabButtons = [];
        this.buyButtons = [];
        this.notificationGroup = null;
    }

    create() {
        addBackdrop(this.scene, 'bg_desktop', 0.4);
        this.bg = this.scene.add.graphics();
        this.bg.fillStyle(0x050505, 0.9);
        this.bg.fillRect(10, 10, 780, 580);
        this.bg.lineStyle(2, 0x00ff00, 0.6);
        this.bg.strokeRect(10, 10, 780, 580);

        // Title bar
        this.bg.fillStyle(0x002200, 0.9);
        this.bg.fillRect(10, 10, 780, 28);

        this.scene.add.text(20, 14, '▲ System Upgrades', {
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

    updateCredits(credits) {
        if (this.creditsText && this.creditsText.active) {
            this.creditsText.setText(`💰 ${credits}`);
        } else {
            this.creditsText = this.scene.add.text(400, 14, `💰 ${credits}`, {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '13px',
                color: '#ffff00'
            });
        }
    }

    createTabs(activeTab, onTabSwitch) {
        if (this.tabButtons.length > 0) {
            this.tabButtons.forEach(el => el.destroy());
            this.tabButtons = [];
        }

        const tabs = [
            { id: 'hardware', label: '⚙ Hardware', x: 80 },
            { id: 'security', label: '🛡 Security', x: 240 },
            { id: 'software', label: '🔧 Software', x: 400 }
        ];

        tabs.forEach(tab => {
            const isActive = tab.id === activeTab;
            const bg = this.scene.add.graphics();
            bg.fillStyle(isActive ? 0x003300 : 0x111111, 1);
            bg.fillRect(tab.x - 60, 42, 120, 24);
            bg.lineStyle(1, isActive ? 0x00ff00 : 0x333333, 1);
            bg.strokeRect(tab.x - 60, 42, 120, 24);

            const text = this.scene.add.text(tab.x, 49, tab.label, {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '11px',
                color: isActive ? '#00ff00' : '#888888'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            text.on('pointerdown', () => onTabSwitch(tab.id));

            this.tabButtons.push(bg, text);
        });
    }

    clear() {
        this.uiElements.forEach(el => {
            if (el && el.destroy) el.destroy();
        });
        this.uiElements = [];
        this.buyButtons = [];
    }

    renderUpgrades(upgrades, credits, callbacks) {
        this.clear();

        const startY = 75;
        const cardHeight = 62;

        upgrades.forEach((upgrade, i) => {
            const y = startY + i * cardHeight;
            this._createUpgradeCard(upgrade, y, credits, callbacks);
        });

        // Back button
        const backBtn = new Button(this.scene, 310, 560, '< Back to Desktop', callbacks.onBack, 180, 28);
        this.uiElements.push(backBtn);
    }

    _createUpgradeCard(upgrade, y, credits, callbacks) {
        const isMaxed = upgrade.level >= upgrade.maxLevel;
        const canAfford = credits >= upgrade.cost;

        // Card background
        const cardBg = this.scene.add.graphics();
        cardBg.fillStyle(isMaxed ? 0x002200 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 740, 55);
        cardBg.lineStyle(1, isMaxed ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 740, 55);
        this.uiElements.push(cardBg);

        // Icon + name
        const nameText = this.scene.add.text(40, y + 5, `${upgrade.icon} ${upgrade.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '14px',
            color: isMaxed ? '#006600' : '#00ff00'
        });
        this.uiElements.push(nameText);

        // Description
        const descText = this.scene.add.text(40, y + 24, upgrade.description, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '10px', color: '#888888'
        });
        this.uiElements.push(descText);

        // Level bar
        const barWidth = 120;
        const barX = 400;
        const barY = y + 10;
        const barBg = this.scene.add.graphics();
        barBg.fillStyle(0x333333, 1);
        barBg.fillRect(barX, barY, barWidth, 12);
        const fillWidth = (upgrade.level / upgrade.maxLevel) * barWidth;
        barBg.fillStyle(isMaxed ? 0x006600 : 0x00ff00, 1);
        barBg.fillRect(barX, barY, fillWidth, 12);
        barBg.lineStyle(1, 0x00ff00, 0.3);
        barBg.strokeRect(barX, barY, barWidth, 12);
        this.uiElements.push(barBg);

        const levelText = this.scene.add.text(barX + barWidth / 2, barY + 1, `${upgrade.level}/${upgrade.maxLevel}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: '#ffffff'
        }).setOrigin(0.5, 0);
        this.uiElements.push(levelText);

        // Category label
        const catLabel = this.scene.add.text(400, y + 35, upgrade.category.toUpperCase(), {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '8px', color: '#555555'
        });
        this.uiElements.push(catLabel);

        // Cost / Buy button
        if (isMaxed) {
            const maxText = this.scene.add.text(670, y + 15, 'MAXED', {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#006600'
            });
            this.uiElements.push(maxText);
        } else {
            const costText = this.scene.add.text(570, y + 8, `💰 ${upgrade.cost}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '12px',
                color: canAfford ? '#ffff00' : '#ff4444'
            });
            this.uiElements.push(costText);

            const buyBtn = new Button(this.scene, 660, y + 10, 'BUY', () => {
                callbacks.onPurchase(upgrade.id);
            }, 80, 32);
            this.uiElements.push(buyBtn);
            this.buyButtons.push({ btn: buyBtn, id: upgrade.id });
        }
    }

    renderSoftwareShop(tools, playerLevel, credits, callbacks) {
        this.clear();

        const startY = 75;
        const cardHeight = 55;

        tools.forEach((tool, i) => {
            const y = startY + i * cardHeight;

            if (y + cardHeight > 550) return; // Prevent overflow

            // Check visibility
            const isVisible = tool.unlockLevel <= playerLevel || tool.installed;
            if (!isVisible) {
                // Show locked placeholder
                const lockedBg = this.scene.add.graphics();
                lockedBg.fillStyle(0x0a0a0a, 0.5);
                lockedBg.fillRect(30, y, 740, 48);
                lockedBg.lineStyle(1, 0x333333, 0.3);
                lockedBg.strokeRect(30, y, 740, 48);
                this.uiElements.push(lockedBg);

                const lockText = this.scene.add.text(400, y + 18, `🔒 Unlocks at Level ${tool.unlockLevel}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#555555'
                }).setOrigin(0.5);
                this.uiElements.push(lockText);
                return;
            }

            this._createToolCard(tool, y, credits, callbacks);
        });

        // Back button
        const backBtn = new Button(this.scene, 310, 560, '< Back to Desktop', callbacks.onBack, 180, 28);
        this.uiElements.push(backBtn);
    }

    _createToolCard(tool, y, credits, callbacks) {
        const isInstalled = tool.installed;
        const canUpgrade = isInstalled && tool.version < tool.maxVersion;
        const canAffordInstall = credits >= tool.installCost;
        const canAffordUpgrade = credits >= tool.upgradeCost;

        // Card background
        const cardBg = this.scene.add.graphics();
        cardBg.fillStyle(isInstalled ? 0x001a00 : 0x0d0d0d, 1);
        cardBg.fillRect(30, y, 740, 48);
        cardBg.lineStyle(1, isInstalled ? 0x006600 : 0x00ff00, 0.3);
        cardBg.strokeRect(30, y, 740, 48);
        this.uiElements.push(cardBg);

        // Icon + name
        const nameText = this.scene.add.text(40, y + 4, `${tool.icon} ${tool.name}`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '13px',
            color: isInstalled ? '#00ff00' : '#888888'
        });
        this.uiElements.push(nameText);

        // Description
        const descText = this.scene.add.text(40, y + 22, `${tool.description}  [${tool.command}]`, {
            fontFamily: '"Courier New", Courier, monospace', fontSize: '9px', color: '#666666'
        });
        this.uiElements.push(descText);

        // Version / status
        if (isInstalled) {
            const verText = this.scene.add.text(420, y + 6, `v${tool.version}/${tool.maxVersion}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#00cc00'
            });
            this.uiElements.push(verText);

            // Upgrade button
            if (canUpgrade) {
                const costText = this.scene.add.text(500, y + 6, `💰 ${tool.upgradeCost}`, {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px',
                    color: canAffordUpgrade ? '#ffff00' : '#ff4444'
                });
                this.uiElements.push(costText);

                const upBtn = new Button(this.scene, 590, y + 6, 'UPGRADE', () => {
                    callbacks.onUpgrade(tool.id);
                }, 80, 24);
                this.uiElements.push(upBtn);
            } else {
                const maxText = this.scene.add.text(590, y + 10, 'MAXED', {
                    fontFamily: '"Courier New", Courier, monospace', fontSize: '11px', color: '#006600'
                });
                this.uiElements.push(maxText);
            }

            // SELL Button
            if (tool.baseCost > 0) {
                const sellBtn = new Button(this.scene, 690, y + 6, 'SELL', () => {
                    callbacks.onSell(tool.id);
                }, 60, 24);
                sellBtn.label.setColor('#ffaa00');
                this.uiElements.push(sellBtn);
            }

        } else {
            // Install button
            const costText = this.scene.add.text(550, y + 6, `💰 ${tool.installCost}`, {
                fontFamily: '"Courier New", Courier, monospace', fontSize: '11px',
                color: canAffordInstall ? '#ffff00' : '#ff4444'
            });
            this.uiElements.push(costText);

            const installBtn = new Button(this.scene, 660, y + 6, 'INSTALL', () => {
                callbacks.onInstall(tool.id);
            }, 90, 30);
            this.uiElements.push(installBtn);
        }
    }

    showNotification(text, color = '#00ff00') {
        if (this.notificationGroup) {
            this.notificationGroup.destroy();
        }

        const container = this.scene.add.container(400, 300);
        container.setDepth(100);
        container.setAlpha(0);
        container.setScale(0.8);

        const bg = this.scene.add.graphics();
        bg.fillStyle(0x000000, 0.9);
        bg.fillRoundedRect(-200, -30, 400, 60, 10);
        bg.lineStyle(2, 0xffffff, 1); // White border for contrast
        bg.strokeRoundedRect(-200, -30, 400, 60, 10);
        container.add(bg);

        // Icon
        const icon = this.scene.add.text(-180, 0, '⚡', { fontSize: '24px' }).setOrigin(0.5);
        container.add(icon);

        const msgText = this.scene.add.text(0, 0, text, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: color,
            align: 'center',
            wordWrap: { width: 340 }
        }).setOrigin(0.5);
        container.add(msgText);

        this.notificationGroup = container;

        // Animate
        this.scene.tweens.add({
            targets: container,
            alpha: 1,
            scale: 1,
            y: 300,
            duration: 300,
            ease: 'Back.out',
            onComplete: () => {
                this.scene.time.delayedCall(2500, () => {
                    this.scene.tweens.add({
                        targets: container,
                        alpha: 0,
                        y: 250,
                        duration: 300,
                        onComplete: () => container.destroy()
                    });
                });
            }
        });
    }
}
