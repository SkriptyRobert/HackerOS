/**
 * Button – retro styled interactive button
 */
export default class Button {
    constructor(scene, x, y, text, callback, width = 180, height = 36) {
        this.scene = scene;
        this.callback = callback;
        this.enabled = true;

        // Container
        this.container = scene.add.container(x, y);

        // Background
        this.bg = scene.add.graphics();
        this._drawBg(0x0a0a0a, 0x00ff00);
        this.container.add(this.bg);

        // Text
        this.label = scene.add.text(width / 2, height / 2, text, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#00ff00'
        }).setOrigin(0.5);
        this.container.add(this.label);

        // Interactive zone
        this.hitZone = scene.add.zone(width / 2, height / 2, width, height).setInteractive({ useHandCursor: true });
        this.container.add(this.hitZone);

        this.width = width;
        this.height = height;

        // Events
        this.hitZone.on('pointerover', () => {
            if (!this.enabled) return;
            this._drawBg(0x003300, 0x00ff00);
            this.label.setColor('#33ff33');
        });

        this.hitZone.on('pointerout', () => {
            if (!this.enabled) return;
            this._drawBg(0x0a0a0a, 0x00ff00);
            this.label.setColor('#00ff00');
        });

        this.hitZone.on('pointerdown', () => {
            if (!this.enabled) return;
            this._drawBg(0x005500, 0x33ff33);
            this.label.setColor('#ffffff');
        });

        this.hitZone.on('pointerup', () => {
            if (!this.enabled) return;
            this._drawBg(0x003300, 0x00ff00);
            this.label.setColor('#33ff33');
            if (this.callback) this.callback();
        });
    }

    _drawBg(fill, stroke) {
        this.bg.clear();
        this.bg.fillStyle(fill, 1);
        this.bg.fillRect(0, 0, this.width, this.height);
        this.bg.lineStyle(1, stroke, 0.8);
        this.bg.strokeRect(0, 0, this.width, this.height);
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (enabled) {
            this.label.setColor('#00ff00');
            this.label.setAlpha(1);
            this._drawBg(0x0a0a0a, 0x00ff00);
        } else {
            this.label.setColor('#444444');
            this.label.setAlpha(0.5);
            this._drawBg(0x0a0a0a, 0x333333);
        }
    }

    setText(text) {
        this.label.setText(text);
    }

    setVisible(visible) {
        this.container.setVisible(visible);
    }

    destroy() {
        this.container.destroy();
    }

    setPosition(x, y) {
        this.container.setPosition(x, y);
    }
}
