import { addBackdrop } from '../ui/SceneBackdrop.js';
import { FACTIONS } from '../systems/FactionSystem.js';

/**
 * Dark-market fence for stolen data.
 */
export default class MarketScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MarketScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#050308');
        this.cameras.main.fadeIn(300);

        const systems = this.registry.get('systems');
        this.economy = systems.economy;
        this.loot = systems.loot;
        this.factionSystem = systems.factionSystem;
        this.globalState = systems.globalState;
        this.reputation = systems.reputation;

        addBackdrop(this, 'bg_mission', 0.62);

        const panel = this.add.graphics();
        panel.fillStyle(0x08040c, 0.88);
        panel.fillRect(20, 16, 760, 568);
        panel.lineStyle(2, 0xbb33ff, 0.7);
        panel.strokeRect(20, 16, 760, 568);
        panel.fillStyle(0x1a0520, 0.95);
        panel.fillRect(20, 16, 760, 32);

        this.add.text(32, 22, 'DARKNET MARKET  //  anonymous fence', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#dd88ff'
        });

        const closeBtn = this.add.text(750, 22, '[X]', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#ff5555'
        }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
        closeBtn.on('pointerdown', () => this.scene.start('DesktopScene'));

        this.status = this.add.text(32, 58, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#c8ffc8'
        });

        this.listText = this.add.text(32, 92, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#e0e0e0',
            lineSpacing: 6
        });

        this._drawButtons();
        this._refresh();
    }

    _marketMult() {
        const stability = this.globalState ? this.globalState.get('marketStability') : 80;
        return 0.75 + (stability / 200);
    }

    _refresh() {
        const items = this.loot.getItems();
        const mult = this._marketMult();
        const credits = this.economy.getCredits();
        this.status.setText(
            `wallet ${credits} cr   stash ${items.length} files   listed value ${this.loot.getStashValue()} cr   rate x${mult.toFixed(2)}`
        );

        if (items.length === 0) {
            this.listText.setText('No product in stash.\nBreak into a host, then download loot files from the shell.');
            return;
        }

        const lines = items.slice(0, 16).map((item, i) => {
            const payout = Math.floor(item.value * mult);
            return `${String(i + 1).padStart(2, '0')}  ${item.type.padEnd(10)} ${item.name.padEnd(22)} ask ${payout}cr   src ${item.source}`;
        });
        if (items.length > 16) lines.push(`... ${items.length - 16} more`);
        this.listText.setText(lines.join('\n'));
    }

    _drawButtons() {
        const sellAll = this.add.text(32, 540, '[ FENCE ALL ]', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#111111',
            backgroundColor: '#cc66ff',
            padding: { x: 10, y: 6 }
        }).setInteractive({ useHandCursor: true });

        sellAll.on('pointerdown', () => {
            const result = this.loot.sellAll(this.economy, this._marketMult());
            if (result.count === 0) return;
            if (this.factionSystem) this.factionSystem.changeRep(FACTIONS.UNDERGROUND, Math.min(8, result.count));
            if (this.reputation) this.reputation.addXP(Math.floor(result.payout * 0.15));
            this.registry.events.emit('save-game');
            this._refresh();
            this.add.text(400, 500, `Fenced ${result.count} dumps for ${result.payout} cr`, {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '13px',
                color: '#66ff99',
                backgroundColor: '#111111',
                padding: { x: 8, y: 4 }
            }).setOrigin(0.5);
        });

        this.add.text(220, 548, 'Buyers pay more when the street is calm. Heat still follows you home.', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#8866aa'
        });
    }
}
