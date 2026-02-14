/**
 * Window – retro terminal-style window container
 */
export default class Window {
    constructor(scene, x, y, width, height, title) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.title = title;
        this.container = scene.add.container(x, y);
        this.isOpen = true;

        this._create();
    }

    _create() {
        // Background
        this.bg = this.scene.add.graphics();
        this.bg.fillStyle(0x0a0a0a, 0.95);
        this.bg.fillRect(0, 0, this.width, this.height);
        this.bg.lineStyle(2, 0x00ff00, 0.8);
        this.bg.strokeRect(0, 0, this.width, this.height);
        this.container.add(this.bg);

        // Title bar
        this.titleBar = this.scene.add.graphics();
        this.titleBar.fillStyle(0x003300, 0.9);
        this.titleBar.fillRect(0, 0, this.width, 30);
        this.titleBar.lineStyle(1, 0x00ff00, 0.5);
        this.titleBar.strokeRect(0, 0, this.width, 30);
        this.container.add(this.titleBar);

        // Title text
        this.titleText = this.scene.add.text(10, 5, this.title, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#00ff00'
        });
        this.container.add(this.titleText);

        // Close button
        this.closeBtn = this.scene.add.text(this.width - 25, 5, '[X]', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            color: '#ff4444'
        }).setInteractive({ useHandCursor: true });

        this.closeBtn.on('pointerover', () => this.closeBtn.setColor('#ff8888'));
        this.closeBtn.on('pointerout', () => this.closeBtn.setColor('#ff4444'));
        this.closeBtn.on('pointerdown', () => this.close());
        this.container.add(this.closeBtn);

        // Make draggable by title bar area
        this.dragZone = this.scene.add.zone(this.width / 2, 15, this.width, 30).setInteractive({ useHandCursor: true, draggable: true });
        this.container.add(this.dragZone);

        this.scene.input.setDraggable(this.dragZone);
        this.dragZone.on('drag', (pointer, dragX, dragY) => {
            this.container.x += dragX - this.width / 2;
            this.container.y += dragY - 15;
        });
    }

    close() {
        this.isOpen = false;
        this.container.destroy();
        this.scene.events.emit('window-close', this.title);
    }

    getContentY() {
        return 35;
    }

    addToContainer(gameObject) {
        this.container.add(gameObject);
    }

    setDepth(depth) {
        this.container.setDepth(depth);
    }

    destroy() {
        if (this.container) {
            this.container.destroy();
        }
    }
}
