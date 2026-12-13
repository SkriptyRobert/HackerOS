/**
 * MessengerScene – IRC-style chat UI showing NPC messages.
 * Accessible from the desktop messenger icon.
 */
export default class MessengerScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MessengerScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        this.systems = this.registry.get('systems');
        this.npcSystem = this.systems.npcSystem;

        // Mark messages as read
        this.npcSystem.markAllRead();

        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);
        if (this.textures.exists('bg_desktop')) {
            this.add.image(width / 2, height / 2, 'bg_desktop').setDisplaySize(width, height).setAlpha(0.35);
            this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.45);
        }

        // Header bar
        this.add.rectangle(width / 2, 25, width, 50, 0x111111);
        this.add.text(20, 12, '💬 DARKNET MESSENGER', {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            color: '#00ff00'
        });

        // Back button
        const backBtn = this.add.text(width - 80, 12, '[ BACK ]', {
            fontFamily: '"Courier New", monospace',
            fontSize: '14px',
            color: '#888888'
        }).setInteractive({ useHandCursor: true });

        backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
        backBtn.on('pointerout', () => backBtn.setColor('#888888'));
        backBtn.on('pointerdown', () => this.scene.start('DesktopScene'));

        // Scroll state
        this.scrollY = 0;
        this.maxScrollY = 0;

        // Render messages
        this._renderMessages(width, height);

        // Mouse wheel scrolling
        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            this.scrollY = Phaser.Math.Clamp(this.scrollY + deltaY * 0.5, 0, this.maxScrollY);
            this._renderMessages(width, height);
        });
    }

    _renderMessages(width, height) {
        // Destroy old dynamic elements on re-render (scroll)
        if (this._msgElements) {
            this._msgElements.forEach(el => el.destroy());
        }
        this._msgElements = [];

        const groups = this.npcSystem.getGroupedHistory();
        const npcIds = Object.keys(groups);

        if (npcIds.length === 0) {
            const t = this.add.text(width / 2, height / 2, 'No messages yet.\nComplete quests to receive intel.', {
                fontFamily: '"Courier New", monospace',
                fontSize: '16px',
                color: '#555555',
                align: 'center'
            }).setOrigin(0.5);
            this._msgElements.push(t);
            return;
        }

        const topBound = 55;
        const bottomBound = height - 40;
        let y = 70 - this.scrollY;
        const leftMargin = 20;
        const maxWidth = width - 40;

        for (const npcId of npcIds) {
            const group = groups[npcId];
            const npc = group.npc;

            // NPC header (only render if visible)
            if (y > topBound - 30 && y < bottomBound) {
                this._loadAndDisplayAvatar(npc, leftMargin, y, 40);
                const h = this.add.text(leftMargin + 50, y, `── ${npc.handle} [${npc.role}] ──`, {
                    fontFamily: '"Courier New", monospace',
                    fontSize: '14px',
                    color: npc.themeColor || '#00ff00',
                    fontStyle: 'bold'
                });
                this._msgElements.push(h);
            }
            y += 24;

            // Messages (show last 12 per NPC)
            for (const msg of group.messages.slice(-12)) {
                if (y > topBound - 10 && y < bottomBound) {
                    const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    const prefix = `[${timeStr}] <${npc.handle}> `;
                    const pTxt = this.add.text(leftMargin + 50, y, prefix, {
                        fontFamily: '"Courier New", monospace',
                        fontSize: '12px',
                        color: npc.themeColor || '#00ff00'
                    });
                    this._msgElements.push(pTxt);

                    const mTxt = this.add.text(leftMargin + 50 + prefix.length * 7.2, y, msg.text, {
                        fontFamily: '"Courier New", monospace',
                        fontSize: '12px',
                        color: '#cccccc',
                        wordWrap: { width: maxWidth - 50 - prefix.length * 7.2 - 20 }
                    });
                    this._msgElements.push(mTxt);
                }
                y += 22;
            }

            y += 20;
        }

        // Track total content height for scroll bounds
        const totalContentHeight = y + this.scrollY - 70;
        this.maxScrollY = Math.max(0, totalContentHeight - (bottomBound - 70));

        // Bottom bar
        const bar = this.add.rectangle(width / 2, height - 20, width, 40, 0x111111);
        this._msgElements.push(bar);
        const hint = this.add.text(leftMargin, height - 28, '> Messages are read-only. NPCs contact you automatically.' + (this.maxScrollY > 0 ? ' [Scroll to see more]' : ''), {
            fontFamily: '"Courier New", monospace',
            fontSize: '11px',
            color: '#555555'
        });
        this._msgElements.push(hint);
    }

    shutdown() {
        // No persistent listeners to clean up, but ensures UI objects are released
    }

    _loadAndDisplayAvatar(npc, x, y, size) {
        if (!npc.handle) return;

        const texKey = 'avatar_' + npc.handle;
        if (this.textures.exists(texKey)) {
            this.add.image(x, y, texKey).setOrigin(0, 0).setDisplaySize(size, size);
        } else {
            console.warn(`Avatar texture not found: ${texKey}`);
        }
    }
}
