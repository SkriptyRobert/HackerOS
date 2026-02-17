/**
 * TerminalUI - Handles rendering of terminal text, progress bars, and input line.
 */
import ProgressBar from './ProgressBar.js';

export default class TerminalUI {
    /**
     * @param {Phaser.Scene} scene - The parent scene
     */
    constructor(scene) {
        this.scene = scene;
        this.outputLines = [];
        this.maxVisibleLines = 24;
        this.lineStartY = 45;
        this.outputTextObjects = [];
        this.isProcessing = false;
    }

    create() {
        this._createBackground();
        this._createTitleBar();
        this._createInputArea();
        this._createProgressBar();
        this._createThreatTimer();
    }

    _createBackground() {
        this.bg = this.scene.add.graphics();
        this.bg.fillStyle(0x050505, 0.98);
        this.bg.fillRect(10, 10, 780, 580);
        this.bg.lineStyle(2, 0x00ff00, 0.6);
        this.bg.strokeRect(10, 10, 780, 580);
    }

    _createTitleBar() {
        this.bg.fillStyle(0x002200, 0.9);
        this.bg.fillRect(10, 10, 780, 28);

        this.scene.add.text(20, 14, 'root@hackeros:~$', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        });

        const closeBtn = this.scene.add.text(765, 14, '[X]', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#ff4444'
        }).setInteractive({ useHandCursor: true });

        closeBtn.on('pointerover', () => closeBtn.setColor('#ff8888'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#ff4444'));
        closeBtn.on('pointerdown', () => this.scene._goBack());
    }

    _createInputArea() {
        this.promptText = this.scene.add.text(20, 555, '> ', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#00ff00'
        });

        this.inputText = this.scene.add.text(40, 555, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#33ff33'
        });

        this.cursor = this.scene.add.text(40, 555, '_', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#00ff00'
        });

        this.scene.tweens.add({
            targets: this.cursor,
            alpha: 0,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    _createProgressBar() {
        this.progressBar = new ProgressBar(this.scene, 20, 520, 760, 20);
        this.progressBar.bgGraphics.setVisible(false);
        this.progressBar.fillGraphics.setVisible(false);
        this.progressBar.percentText.setVisible(false);
    }

    _createThreatTimer() {
        this.threatTimerText = this.scene.add.text(400, 8, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#ff4444'
        }).setOrigin(0.5, 0);
    }

    updateInputText(text) {
        this.inputText.setText(text);
        if (this.cursor && this.cursor.active) {
            this.cursor.setX(40 + text.length * 8.4);
        }
    }

    addLine(text, color = '#00ff00') {
        this.outputLines.push({ text, color });
        if (this.outputLines.length > this.maxVisibleLines) {
            this.outputLines.shift();
        }
        this.renderOutput();
    }

    renderOutput() {
        // Ensure we have enough text objects
        while (this.outputTextObjects.length < this.outputLines.length) {
            const t = this.scene.add.text(20, 0, '', {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '13px',
                color: '#00ff00',
                wordWrap: { width: 750 }
            });
            this.outputTextObjects.push(t);
        }

        // Hide unused objects
        for (let i = this.outputLines.length; i < this.outputTextObjects.length; i++) {
            this.outputTextObjects[i].setVisible(false);
        }

        // Update active objects
        this.outputLines.forEach((line, i) => {
            const t = this.outputTextObjects[i];
            t.setY(this.lineStartY + i * 20);
            t.setText(line.text);
            t.setColor(line.color);
            t.setVisible(true);
        });
    }

    clear() {
        this.outputLines = [];
        this.renderOutput();
    }

    showProcessing(duration, completionCallback) {
        this.isProcessing = true;
        this.progressBar.bgGraphics.setVisible(true);
        this.progressBar.fillGraphics.setVisible(true);
        this.progressBar.percentText.setVisible(true);
        this.promptText.setVisible(false);
        this.inputText.setVisible(false);
        this.cursor.setVisible(false);

        this.progressBar.start(duration, () => {
            if (!this.scene.scene.isActive()) return;
            this.progressBar.bgGraphics.setVisible(false);
            this.progressBar.fillGraphics.setVisible(false);
            this.progressBar.percentText.setVisible(false);
            this.promptText.setVisible(true);
            this.inputText.setVisible(true);
            this.cursor.setVisible(true);
            this.isProcessing = false;
            this.progressBar.reset();
            if (completionCallback) completionCallback();
        });
    }

    setProcessing(isProcessing) {
        this.isProcessing = isProcessing;
    }
}
