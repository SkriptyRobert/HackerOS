import UpgradeUI from '../ui/UpgradeUI.js';

/**
 * UpgradeScene v2.1 – Hardware upgrades + Software (Tools) shop
 * Refactored to use UpgradeUI for rendering.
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
        this.systems = systems;

        this.ui = new UpgradeUI(this);
        this.ui.create();
        this.ui.updateCredits(this.economy.getCredits());

        this.activeTab = 'hardware'; // 'hardware' | 'security' | 'software'

        // Listen for events to show notifications
        this.emitter.on('upgrade-purchased', this._onUpgradePurchased, this);
        this.emitter.on('tool-installed', this._onToolInstalled, this);
        this.emitter.on('tool-upgraded', this._onToolUpgraded, this);
        this.emitter.on('tool-uninstalled', this._onToolUninstalled, this);

        this._renderTab();
    }

    _renderTab() {
        this.ui.createTabs(this.activeTab, (tabId) => {
            this.activeTab = tabId;
            this._renderTab();
        });

        const callbacks = {
            onBack: () => this._goBack(),
            onPurchase: (id) => this._purchaseUpgrade(id),
            onInstall: (id) => this._installTool(id),
            onUpgrade: (id) => this._upgradeTool(id),
            onSell: (id) => this._sellTool(id)
        };

        if (this.activeTab === 'hardware' || this.activeTab === 'security') {
            const upgrades = this.upgradeSystem.getUpgradesByCategory(this.activeTab);
            // Append passive upgrades to security tab
            if (this.activeTab === 'security') {
                const passive = this.upgradeSystem.getUpgradesByCategory('passive');
                upgrades.push(...passive);
            }

            // Map upgrades to include cost info
            const displayUpgrades = upgrades.map(u => ({
                ...u,
                cost: this.upgradeSystem.getUpgradeCost(u.id)
            }));

            this.ui.renderUpgrades(displayUpgrades, this.economy.getCredits(), callbacks);

        } else if (this.activeTab === 'software') {
            const allToolIds = this.toolSystem.getAllToolIds();
            const displayTools = allToolIds.map(id => {
                const tool = this.toolSystem.tools[id];
                return {
                    id,
                    ...tool,
                    installCost: this.toolSystem.getInstallCost(id),
                    upgradeCost: this.toolSystem.getUpgradeCost(id)
                };
            });

            this.ui.renderSoftwareShop(displayTools, this.reputation.getLevel(), this.economy.getCredits(), callbacks);
        }
    }

    _purchaseUpgrade(id) {
        if (this.upgradeSystem.purchaseUpgrade(id, this.economy)) {
            this._playUpgradeSound();
            this.ui.updateCredits(this.economy.getCredits());
            this._renderTab();
            this._autoSave();
        }
    }

    _installTool(id) {
        if (this.toolSystem.installTool(id, this.economy)) {
            this._playUpgradeSound();
            this.ui.updateCredits(this.economy.getCredits());
            this._renderTab();
            this._autoSave();
        }
    }

    _upgradeTool(id) {
        if (this.toolSystem.upgradeTool(id, this.economy)) {
            this._playUpgradeSound();
            this.ui.updateCredits(this.economy.getCredits());
            this._renderTab();
            this._autoSave();
        }
    }

    _sellTool(id) {
        this.toolSystem.uninstallTool(id, this.economy);
        this._playSellSound();
        this.ui.updateCredits(this.economy.getCredits());
        this._renderTab();
        this._autoSave();
    }

    _playUpgradeSound() {
        if (this.toolSystem && this.systems.soundManager) {
            this.systems.soundManager.playSFX('success');
        }
    }

    _playSellSound() {
        if (this.toolSystem && this.systems.soundManager) {
            this.systems.soundManager.playSFX('connect');
        }
    }

    _goBack() {
        this.cameras.main.fadeOut(200, 0, 0, 0);
        this.time.delayedCall(200, () => {
            this.scene.start('DesktopScene');
        });
    }

    _autoSave() {
        this.registry.events.emit('save-game');
    }

    _onUpgradePurchased(data) {
        this.ui.showNotification(data.feedback, '#00ff00');
    }

    _onToolInstalled(data) {
        this.ui.showNotification(`Installed ${data.name}!`, '#00ffc8');
    }

    _onToolUpgraded(data) {
        this.ui.showNotification(`Upgraded ${data.name} to v${data.version}`, '#ffff00');
    }

    _onToolUninstalled(data) {
        this.ui.showNotification(`Sold ${data.name}`, '#ff8800');
    }

    shutdown() {
        this.emitter.off('upgrade-purchased', this._onUpgradePurchased, this);
        this.emitter.off('tool-installed', this._onToolInstalled, this);
        this.emitter.off('tool-upgraded', this._onToolUpgraded, this);
        this.emitter.off('tool-uninstalled', this._onToolUninstalled, this);

        // Clean up UI elements to prevent leaks
        if (this.ui) {
            this.ui.destroy();
        }
        // Close cached AudioContext if any
        if (this._audioCtx) {
            this._audioCtx.close().catch(() => { });
            this._audioCtx = null;
        }
    }
}
