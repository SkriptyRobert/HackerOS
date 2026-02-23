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

        // Background
        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);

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

        // Render messages
        this._renderMessages(width, height);
    }

    _renderMessages(width, height) {
        const groups = this.npcSystem.getGroupedHistory();
        const npcIds = Object.keys(groups);

        if (npcIds.length === 0) {
            this.add.text(width / 2, height / 2, 'No messages yet.\nComplete quests to receive intel.', {
                fontFamily: '"Courier New", monospace',
                fontSize: '16px',
                color: '#555555',
                align: 'center'
            }).setOrigin(0.5);
            return;
        }

        // Scrollable message area
        let y = 70;
        const leftMargin = 20;
        const maxWidth = width - 40;

        for (const npcId of npcIds) {
            const group = groups[npcId];
            const npc = group.npc;

            // Render Avatar (asynchronously logic)
            this._loadAndDisplayAvatar(npc, leftMargin, y, 40);

            // NPC header
            this.add.text(leftMargin + 50, y, `── ${npc.handle} [${npc.role}] ──`, {
                fontFamily: '"Courier New", monospace',
                fontSize: '14px',
                color: npc.themeColor || '#00ff00',
                fontStyle: 'bold'
            });
            y += 24;

            // Messages
            for (const msg of group.messages.slice(-8)) { // Show last 8 per NPC
                const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                });

                const prefix = `[${timeStr}] <${npc.handle}> `;
                this.add.text(leftMargin + 50, y, prefix, {
                    fontFamily: '"Courier New", monospace',
                    fontSize: '12px',
                    color: npc.themeColor || '#00ff00'
                });

                this.add.text(leftMargin + 50 + prefix.length * 7.2, y, msg.text, {
                    fontFamily: '"Courier New", monospace',
                    fontSize: '12px',
                    color: '#cccccc',
                    wordWrap: { width: maxWidth - 50 - prefix.length * 7.2 - 20 }
                });

                y += 22;

                // Stop if we're running out of screen
                if (y > height - 40) break;
            }

            y += 20; // Extra padding between NPCs to account for avatar height if few messages
            if (y > height - 40) break;
        }

        // Input area at bottom (cosmetic – no real input)
        this.add.rectangle(width / 2, height - 20, width, 40, 0x111111);
        this.add.text(leftMargin, height - 28, '> Messages are read-only. NPCs contact you automatically.', {
            fontFamily: '"Courier New", monospace',
            fontSize: '11px',
            color: '#555555'
        });
    }

    shutdown() {
        // No persistent listeners to clean up, but ensures UI objects are released
    }

    _loadAndDisplayAvatar(npc, x, y, size) {
        if (!npc.avatarSvg) return;

        const texKey = 'npc_avatar_' + npc.handle;
        if (this.textures.exists(texKey)) {
            this.add.image(x, y, texKey).setOrigin(0, 0).setDisplaySize(size, size);
        } else {
            const encoded = btoa(unescape(encodeURIComponent(npc.avatarSvg)));
            const dataUri = 'data:image/svg+xml;base64,' + encoded;

            this.load.svg(texKey, dataUri, { width: 100, height: 100 });
            this.load.once(`filecomplete-svg-${texKey}`, () => {
                if (!this.scene) return;
                this.add.image(x, y, texKey).setOrigin(0, 0).setDisplaySize(size, size);
            });
            this.load.start();
        }
    }
}
