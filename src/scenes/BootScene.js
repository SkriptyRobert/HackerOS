
/**
 * BootScene – fake BIOS boot animation
 */
export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Load assets
        this.load.image('bg_desktop', 'assets/bg_desktop.jpg');
        this.load.image('bg_terminal', 'assets/bg_terminal.jpg');
        this.load.image('bg_mission', 'assets/bg_mission.jpg');
        this.load.svg('icon_terminal', 'assets/icon_terminal.svg');
        this.load.svg('icon_upgrade', 'assets/icon_upgrade.svg');
        this.load.svg('icon_mission', 'assets/icon_contracts.svg');
        this.load.svg('icon_messenger', 'assets/icon_messenger.svg');
        this.load.svg('icon_intel', 'assets/icon_intel.svg');
        this.load.image('icon_loot', 'assets/icon_loot.jpg');
        this.load.image('icon_market', 'assets/icon_market.jpg');
        this.load.image('icon_netmap', 'assets/icon_netmap.jpg');

        // Preload NPC avatars (generated earlier)
        this.load.image('avatar_z3r0c00l', 'assets/npc_z3r0c00l.png');
        this.load.image('avatar_ph4ntom', 'assets/npc_ph4ntom.png');
        this.load.image('avatar_n1ghtshade', 'assets/npc_n1ghtshade.png');
        this.load.image('avatar_sp3ctr3', 'assets/npc_sp3ctr3.png');
        this.load.image('avatar_gh0st', 'assets/npc_gh0st.png');

        // Handle missing assets gracefully
        this.load.on('loaderror', (fileObj) => {
            console.log(`[BootScene] creating placeholder for ${fileObj.key}`);
            this.textures.createCanvas(fileObj.key, 800, 600);
        });
    }

    create() {
        this.cameras.main.setBackgroundColor('#000000');

        // Generate placeholder textures for any that failed to load or weren't found
        const textures = ['bg_desktop', 'bg_terminal', 'bg_mission'];
        textures.forEach(key => {
            if (!this.textures.exists(key)) {
                const g = this.add.graphics();
                g.fillStyle(0x001100, 1);
                g.fillRect(0, 0, 800, 600);
                g.generateTexture(key, 800, 600);
                g.destroy();
            }
        });

        // Icon placeholders
        const icons = ['icon_terminal', 'icon_upgrade', 'icon_mission', 'icon_messenger', 'icon_loot', 'icon_market', 'icon_netmap'];
        icons.forEach(key => {
            if (!this.textures.exists(key)) {
                const g = this.add.graphics();
                g.fillStyle(0x00ff00, 0.2);
                g.lineStyle(2, 0x00ff00, 1);
                g.strokeRect(0, 0, 64, 64);
                g.generateTexture(key, 64, 64);
                g.destroy();
            }
        });

        const bootLines = [
            '[BIOS] Initializing kernel.............. OK',
            '[BIOS] Mounting /root................... OK',
            '[BIOS] Loading network stack............ OK',
            '[BIOS] Checking hardware................ OK',
            '[BIOS] Detecting CPU cores.............. 4 cores',
            '[BIOS] Allocating memory................ 8192 MB',
            '[BIOS] Loading crypto modules........... OK',
            '[BIOS] Initializing ToolSystem.......... 12 tools',
            '[BIOS] Loading DefenseGrid.............. ARMED',
            '[BIOS] Starting QuestTracker............ READY',
            '[BIOS] Initializing NetworkSimulator.... ONLINE',
            '[BIOS] Loading NPCSystem................ 5 contacts',
            '[BIOS] Starting SoundManager............ ACTIVE',
            '[BIOS] Establishing secure tunnel....... OK',
            '[BIOS] Verifying kernel integrity....... PASSED',
            '[BIOS] Starting HackerOS v3.0........... OK',
            '',
            '  ██╗  ██╗ █████╗  ██████╗██╗  ██╗███████╗██████╗  ██████╗ ███████╗',
            '  ██║  ██║██╔══██╗██╔════╝██║ ██╔╝██╔════╝██╔══██╗██╔═══██╗██╔════╝',
            '  ███████║███████║██║     █████╔╝ █████╗  ██████╔╝██║   ██║███████╗',
            '  ██╔══██║██╔══██║██║     ██╔═██╗ ██╔══╝  ██╔══██╗██║   ██║╚════██║',
            '  ██║  ██║██║  ██║╚██████╗██║  ██╗███████╗██║  ██║╚██████╔╝███████║',
            '  ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝',
        ];

        this.textY = 30;
        this.lineIndex = 0;
        this.bootTexts = [];

        this._showNextLine(bootLines);
    }

    _showNextLine(lines) {
        if (this.lineIndex >= lines.length) {
            // Boot complete – show click prompt
            this.time.delayedCall(500, () => {
                const clickText = this.add.text(
                    this.cameras.main.centerX,
                    this.cameras.main.height - 60,
                    '[ Click anywhere to continue ]',
                    {
                        fontFamily: '"Courier New", Courier, monospace',
                        fontSize: '16px',
                        color: '#00ff00'
                    }
                ).setOrigin(0.5);

                // Blinking effect
                this.tweens.add({
                    targets: clickText,
                    alpha: 0.2,
                    duration: 600,
                    yoyo: true,
                    repeat: -1
                });

                this.input.once('pointerdown', () => {
                    this.cameras.main.fadeOut(400, 0, 0, 0);
                    this.time.delayedCall(400, () => {
                        this.scene.start('DesktopScene');
                    });
                });
            });
            return;
        }

        const line = lines[this.lineIndex];
        const isAsciiArt = line.includes('█') || line.includes('╗') || line.includes('╚') || line.includes('═');
        const fontSize = isAsciiArt ? '8px' : '13px';

        const text = this.add.text(20, this.textY, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: fontSize,
            color: '#00ff00'
        });

        this.bootTexts.push(text);

        // Type out effect
        let charIndex = 0;
        const typeSpeed = isAsciiArt ? 1 : 15;

        const typeTimer = this.time.addEvent({
            delay: typeSpeed,
            repeat: line.length - 1,
            callback: () => {
                charIndex++;
                text.setText(line.substring(0, charIndex));
            }
        });

        const lineHeight = isAsciiArt ? 11 : 18;
        this.textY += lineHeight;
        this.lineIndex++;

        const delay = isAsciiArt ? 50 : Phaser.Math.Between(150, 500);
        this.time.delayedCall(delay + line.length * typeSpeed, () => {
            this._showNextLine(lines);
        });
    }
}
