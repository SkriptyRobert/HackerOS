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

        this.ui = new UpgradeUI(this);
        this.ui.create();
        this.ui.updateCredits(this.economy.getCredits());

        this.activeTab = 'hardware'; // 'hardware' | 'security' | 'software'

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
        } catch (e) { }
    }

    _playSellSound() {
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

    _goBack() {
        this.cameras.main.fadeOut(200, 0, 0, 0);
        this.time.delayedCall(200, () => {
            this.scene.start('DesktopScene');
        });
    }

    _autoSave() {
        this.registry.events.emit('save-game');
    }
}
