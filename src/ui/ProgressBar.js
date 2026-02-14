/**
 * ProgressBar – animated green progress bar
 */
export default class ProgressBar {
    constructor(scene, x, y, width, height) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.progress = 0;
        this.isRunning = false;
        this.tween = null;

        this._create();
    }

    _create() {
        // Background
        this.bgGraphics = this.scene.add.graphics();
        this.bgGraphics.fillStyle(0x1a1a1a, 1);
        this.bgGraphics.fillRect(this.x, this.y, this.width, this.height);
        this.bgGraphics.lineStyle(1, 0x00ff00, 0.5);
        this.bgGraphics.strokeRect(this.x, this.y, this.width, this.height);

        // Fill bar
        this.fillGraphics = this.scene.add.graphics();

        // Percent text
        this.percentText = this.scene.add.text(
            this.x + this.width / 2,
            this.y + this.height / 2,
            '0%',
            {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '12px',
                color: '#00ff00'
            }
        ).setOrigin(0.5);
    }

    start(duration, onComplete) {
        this.progress = 0;
        this.isRunning = true;

        if (this.tween) this.tween.destroy();

        this.tween = this.scene.tweens.add({
            targets: this,
            progress: 1,
            duration: duration,
            ease: 'Linear',
            onUpdate: () => this._updateBar(),
            onComplete: () => {
                this.isRunning = false;
                this.scene.events.emit('progress-complete');
                if (onComplete) onComplete();
            }
        });
    }

    _updateBar() {
        this.fillGraphics.clear();

        // Gradient-like fill with alternating brightness
        const fillWidth = Math.floor(this.width * this.progress);
        if (fillWidth > 0) {
            this.fillGraphics.fillStyle(0x00cc00, 0.9);
            this.fillGraphics.fillRect(this.x + 1, this.y + 1, fillWidth - 2, this.height - 2);

            // Bright highlight at the end
            if (fillWidth > 4) {
                this.fillGraphics.fillStyle(0x00ff00, 0.4);
                this.fillGraphics.fillRect(this.x + fillWidth - 4, this.y + 1, 3, this.height - 2);
            }
        }

        this.percentText.setText(`${Math.floor(this.progress * 100)}%`);
    }

    reset() {
        if (this.tween) {
            this.tween.destroy();
            this.tween = null;
        }
        this.progress = 0;
        this.isRunning = false;
        this.fillGraphics.clear();
        this.percentText.setText('0%');
    }

    destroy() {
        if (this.tween) this.tween.destroy();
        this.bgGraphics.destroy();
        this.fillGraphics.destroy();
        this.percentText.destroy();
    }

    setPosition(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        this.x = x;
        this.y = y;
        this.bgGraphics.clear();
        this.bgGraphics.fillStyle(0x1a1a1a, 1);
        this.bgGraphics.fillRect(this.x, this.y, this.width, this.height);
        this.bgGraphics.lineStyle(1, 0x00ff00, 0.5);
        this.bgGraphics.strokeRect(this.x, this.y, this.width, this.height);
        this.percentText.setPosition(this.x + this.width / 2, this.y + this.height / 2);
        this._updateBar();
    }
}
