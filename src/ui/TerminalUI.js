/**
 * TerminalUI v3 – Responsive terminal with CRT aesthetics.
 * All positions relative to constructor params (x, y, width, height).
 * Features: glow title bar, blinking cursor, smooth output scrolling.
 */
import ProgressBar from './ProgressBar.js';

export default class TerminalUI {
    constructor(scene, x = 10, y = 10, width = 780, height = 580) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.outputLines = [];
        this.lineHeight = 18;
        this.maxVisibleLines = Math.floor((height - 90) / this.lineHeight);
        this.lineStartY = y + 38;
        this.outputTextObjects = [];
        this.isProcessing = false;

        // Scrolling state
        this.scrollOffset = 0;
        this.maxHistory = 200; // Limit history to prevent runaway memory usage
    }

    create() {
        this._createBackground();
        this._createInputArea();
        this._createProgressBar();
        this._createXPBar();
        this._createThreatTimer();
    }

    _createBackground() {
        this.bg = this.scene.add.graphics();

        // Main terminal body – dark with subtle green tint
        this.bg.fillStyle(0x050805, 0.98);
        this.bg.fillRoundedRect(this.x, this.y, this.width, this.height, 4);

        // Outer glow border
        this.bg.lineStyle(1, 0x003300, 0.4);
        this.bg.strokeRoundedRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4, 3);
        this.bg.lineStyle(2, 0x00ff00, 0.5);
        this.bg.strokeRoundedRect(this.x, this.y, this.width, this.height, 4);

        // Title bar with gradient feel
        this.bg.fillStyle(0x001a00, 1);
        this.bg.fillRect(this.x + 2, this.y + 2, this.width - 4, 28);
        this.bg.lineStyle(1, 0x00ff00, 0.3);
        this.bg.lineBetween(this.x + 2, this.y + 30, this.x + this.width - 2, this.y + 30);

        // Input separator line
        const inputSepY = this.y + this.height - 35;
        this.bg.lineStyle(1, 0x003300, 0.5);
        this.bg.lineBetween(this.x + 10, inputSepY, this.x + this.width - 10, inputSepY);

        // Title text with hostname
        this.scene.add.text(this.x + 10, this.y + 7, 'root@hackeros:~$', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#00ff00'
        });

        // Window controls (dots)
        const dotsX = this.x + this.width - 55;
        const dotsY = this.y + 13;
        const dotGfx = this.scene.add.graphics();
        dotGfx.fillStyle(0xff4444, 1);
        dotGfx.fillCircle(dotsX, dotsY, 5);
        dotGfx.fillStyle(0xffaa00, 1);
        dotGfx.fillCircle(dotsX + 16, dotsY, 5);
        dotGfx.fillStyle(0x00ff00, 1);
        dotGfx.fillCircle(dotsX + 32, dotsY, 5);

        // Close button (invisible hitbox over red dot)
        const closeZone = this.scene.add.zone(dotsX, dotsY, 14, 14)
            .setInteractive({ useHandCursor: true });
        closeZone.on('pointerdown', () => this.scene._goBack());
    }

    _createInputArea() {
        const inputY = this.y + this.height - 25;
        this.promptText = this.scene.add.text(this.x + 10, inputY, '❯ ', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        });

        this.inputText = this.scene.add.text(this.x + 30, inputY, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#33ff33'
        });

        this.cursor = this.scene.add.text(this.x + 30, inputY, '█', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            color: '#00ff00'
        });

        // Blinking cursor animation
        this.scene.tweens.add({
            targets: this.cursor,
            alpha: 0,
            duration: 530,
            yoyo: true,
            repeat: -1,
            ease: 'Stepped',
            easeParams: [1]
        });
    }

    _createProgressBar() {
        this.progressBar = new ProgressBar(
            this.scene,
            this.x + 10,
            this.y + this.height - 60,
            this.width - 20,
            16
        );
        this.progressBar.bgGraphics.setVisible(false);
        this.progressBar.fillGraphics.setVisible(false);
        this.progressBar.percentText.setVisible(false);
    }

    _createXPBar() {
        const textX = this.x + 130;
        const textY = this.y + 9;

        this.xpText = this.scene.add.text(textX, textY, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#00ccff',
            fontStyle: 'bold'
        }).setDepth(10);

        this.xpBarFill = this.scene.add.graphics();
        this.xpBarFill.setDepth(10);

        this.updateXP();

        // Listen for XP changes
        const systems = this.scene.registry.get('systems');
        if (systems && systems.emitter) {
            this._boundUpdateXP = this.updateXP.bind(this);
            systems.emitter.on('xp-changed', this._boundUpdateXP);
            systems.emitter.on('level-up', this._boundUpdateXP);
        }
    }

    updateXP() {
        const systems = this.scene.registry.get('systems');
        if (!systems || !systems.reputation) return;

        const rep = systems.reputation;
        const xp = rep.xp;
        const xpNext = rep.xpToNext;
        const level = rep.level;

        const progress = Math.min(1, xp / xpNext);

        // Update text first
        this.xpText.setText(`LVL ${level} [${Math.floor(progress * 100)}%]`);

        // Position bar after text
        const textW = this.xpText.width;
        const barX = this.x + 130 + textW + 10;
        const barY = this.y + 11;

        // Window controls start at this.width - 55. Add padding.
        const maxBarRight = this.x + this.width - 70;
        const barW = Math.max(10, maxBarRight - barX);
        const xpH = 6;

        this.xpBarFill.clear();

        // Background for the bar itself
        this.xpBarFill.fillStyle(0x003300, 0.4);
        this.xpBarFill.fillRect(barX, barY, barW, xpH);
        this.xpBarFill.lineStyle(1, 0x00ff00, 0.2);
        this.xpBarFill.strokeRect(barX, barY, barW, xpH);

        if (progress > 0) {
            this.xpBarFill.fillStyle(0x00ccff, 0.7);
            this.xpBarFill.fillRect(barX + 1, barY + 1, Math.floor((barW - 2) * progress), xpH - 2);
        }
    }

    _createThreatTimer() {
        this.threatTimerText = this.scene.add.text(
            this.x + this.width / 2,
            this.y + 32,
            '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: '#ff4444'
        }
        ).setOrigin(0.5, 0);
    }

    updateInputText(text) {
        this.inputText.setText(text);
        if (this.cursor && this.cursor.active) {
            this.cursor.setX(this.x + 30 + text.length * 7.8);
        }
    }

    addLine(text, color = '#00ff00') {
        const charWidth = 7.2;
        const padding = 24;
        const maxChars = Math.max(10, Math.floor((this.width - padding) / charWidth) - 4);

        const rawLines = String(text).split('\n');
        let linesAdded = 0;

        for (const rawLine of rawLines) {
            let currentLine = rawLine;
            while (currentLine.length > maxChars) {
                let breakIdx = currentLine.lastIndexOf(' ', maxChars);
                if (breakIdx === -1 || breakIdx === 0) {
                    breakIdx = maxChars; // Force break
                }
                const chunk = currentLine.substring(0, breakIdx);
                this.outputLines.push({ text: chunk, color });
                linesAdded++;
                currentLine = '  ' + currentLine.substring(breakIdx).trimStart();
            }
            if (currentLine || rawLine === '') {
                this.outputLines.push({ text: currentLine, color });
                linesAdded++;
            }
        }

        while (this.outputLines.length > this.maxHistory) {
            this.outputLines.shift();
        }

        // Auto-scroll to bottom if we are already at the bottom
        if (this.scrollOffset === 0) {
            this.renderOutput();
        } else {
            // If the user scrolled up, keep them at that relative position
            this.scrollOffset += linesAdded;
            // Don't let scroll offset exceed the number of hidden lines at the top
            const maxScroll = Math.max(0, this.outputLines.length - this.maxVisibleLines);
            this.scrollOffset = Math.min(this.scrollOffset, maxScroll);
            this.renderOutput();
        }
    }

    renderOutput() {
        // Create text objects on demand (only up to maxVisibleLines needed)
        const linesNeeded = Math.min(this.outputLines.length, this.maxVisibleLines);
        while (this.outputTextObjects.length < linesNeeded) {
            const t = this.scene.add.text(this.x + 12, 0, '', {
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '12px',
                color: '#00ff00'
            });
            this.outputTextObjects.push(t);
        }

        // Hide excess
        for (let i = linesNeeded; i < this.outputTextObjects.length; i++) {
            this.outputTextObjects[i].setVisible(false);
        }

        // Calculate slice to show based on scrollOffset
        // offset 0 = newest lines (bottom), offset > 0 = older lines (scroll up)
        const startIndex = Math.max(0, this.outputLines.length - this.maxVisibleLines - this.scrollOffset);
        const visibleLines = this.outputLines.slice(startIndex, startIndex + this.maxVisibleLines);

        // Render visible lines
        visibleLines.forEach((line, i) => {
            const t = this.outputTextObjects[i];
            t.setY(this.lineStartY + i * this.lineHeight);
            t.setText(line.text);
            t.setColor(line.color);
            t.setVisible(true);
        });
    }

    scroll(deltaLines) {
        const maxScroll = Math.max(0, this.outputLines.length - this.maxVisibleLines);
        this.scrollOffset += deltaLines;

        // Clamp scroll offset
        if (this.scrollOffset < 0) this.scrollOffset = 0;
        if (this.scrollOffset > maxScroll) this.scrollOffset = maxScroll;

        this.renderOutput();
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

        // Reduce visible lines so text doesn't render behind the progress bar
        this._savedMaxVisibleLines = this.maxVisibleLines;
        this.maxVisibleLines = Math.max(1, this.maxVisibleLines - 3);
        this.scrollOffset = 0; // auto-scroll to bottom
        this.renderOutput();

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
            // Restore visible lines
            this.maxVisibleLines = this._savedMaxVisibleLines || this.maxVisibleLines;
            this.renderOutput();
            if (completionCallback) completionCallback();
        });
    }

    setProcessing(isProcessing) {
        this.isProcessing = isProcessing;
    }

    addNPCMessage(msg) {
        const color = msg.color || '#00ff00';
        const prefix = `[${msg.handle}]`;
        this.addLine(`${prefix} ${msg.text}`, color);
    }

    destroy() {
        // Remove event listeners
        const systems = this.scene.registry.get('systems');
        if (systems && systems.emitter && this._boundUpdateXP) {
            systems.emitter.off('xp-changed', this._boundUpdateXP);
            systems.emitter.off('level-up', this._boundUpdateXP);
        }

        // Destroy Phaser objects
        if (this.xpText) this.xpText.destroy();
        if (this.xpBarFill) this.xpBarFill.destroy();
        if (this.progressBar) this.progressBar.destroy();
        // (Other visuals like bg, input text etc would be destroyed by scene shutdown,
        // but it's good practice to be explicit if they are tracked)
    }
}
