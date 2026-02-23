/**
 * NPCPanel v3 – Intel Dossier
 * Rich sidebar showing quest briefing, network intel, NPC handler info,
 * risk assessment, and progress. Detective-style: no commands revealed.
 * Fully responsive: accepts dynamic x, y, width, height.
 */
export default class NPCPanel {
    constructor(scene, x, y, width = 180, height = 480) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.w = width;
        this.h = height;
        this.container = null;
        this.isVisible = false;
        this.elements = {};
    }

    create() {
        // Start offscreen
        this.container = this.scene.add.container(-this.w - 20, this.y);
        this.isCollapsed = true;
        this.isTweening = false;

        // Container specifically for the avatar to easily swap it
        this.avatarContainer = this.scene.add.container(10, 36);
        this.container.add(this.avatarContainer);

        this._buildBackground();
        this._buildHeader();
        this._buildSections();
    }

    openPanel() {
        if (this.isTweening || !this.isCollapsed) return;
        this.isTweening = true;
        this.isCollapsed = false;
        this.scene.tweens.add({
            targets: this.container,
            x: this.x,
            duration: 300,
            ease: 'Power2',
            onComplete: () => { this.isTweening = false; }
        });
    }

    closePanel() {
        if (this.isTweening || this.isCollapsed) return;
        this.isTweening = true;
        this.isCollapsed = true;
        this.scene.tweens.add({
            targets: this.container,
            x: -this.w - 20,
            duration: 300,
            ease: 'Power2',
            onComplete: () => { this.isTweening = false; }
        });
    }

    toggleVisibility() {
        if (this.isCollapsed) this.openPanel();
        else this.closePanel();
    }

    _buildBackground() {
        const bg = this.scene.add.graphics();
        // Dark panel with subtle border glow
        bg.fillStyle(0x0a0a0a, 0.95);
        bg.fillRect(0, 0, this.w, this.h);
        // Double-stroke border for depth
        bg.lineStyle(1, 0x003300, 0.6);
        bg.strokeRect(1, 1, this.w - 2, this.h - 2);
        bg.lineStyle(2, 0x00ff00, 0.8);
        bg.strokeRect(0, 0, this.w, this.h);
        this.container.add(bg);

        // Header bar
        bg.fillStyle(0x001a00, 1);
        bg.fillRect(0, 0, this.w, 28);
        bg.lineStyle(1, 0x00ff00, 0.5);
        bg.lineBetween(0, 28, this.w, 28);
    }

    _buildHeader() {
        const pad = 8;
        const title = this.scene.add.text(pad, 6, '█ INTEL DOSSIER', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '11px',
            color: '#00ff00',
            fontStyle: 'bold'
        });
        this.container.add(title);

        // Classification stamp
        this.elements.classification = this.scene.add.text(this.w - pad, 6, '', {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '9px',
            color: '#ff4444',
            fontStyle: 'bold'
        }).setOrigin(1, 0);
        this.container.add(this.elements.classification);
    }

    _buildSections() {
        const pad = 8;
        const textW = this.w - pad * 2;
        const mono = '"Courier New", Courier, monospace';
        let curY = 36;

        // ─── HANDLER section ────────────────────────────
        this.elements.handlerLabel = this._addLabel(pad, curY, '◆ HANDLER');
        curY += 15;

        // Leave space for 40x40 avatar on the left
        this.elements.handlerName = this.scene.add.text(pad + 48, curY, '', {
            fontFamily: mono, fontSize: '13px', color: '#ffffff', fontStyle: 'bold',
            wordWrap: { width: textW - 48 }
        });
        this.container.add(this.elements.handlerName);

        this.elements.handlerRole = this.scene.add.text(pad + 48, curY + 16, '', {
            fontFamily: mono, fontSize: '10px', color: '#aaaaaa',
            wordWrap: { width: textW - 48 }
        });
        this.container.add(this.elements.handlerRole);

        curY += 45; // pushed down more to fit avatar

        // ─── OBJECTIVE section ──────────────────────────
        this.elements.objLabel = this._addLabel(pad, curY, '◆ OBJECTIVE');
        curY += 15;
        this.elements.objectiveName = this.scene.add.text(pad, curY, '', {
            fontFamily: mono, fontSize: '12px', color: '#ffff00',
            fontStyle: 'bold', wordWrap: { width: textW }
        });
        this.container.add(this.elements.objectiveName);
        curY += 22;

        // ─── BRIEFING section ───────────────────────────
        this.elements.briefLabel = this._addLabel(pad, curY, '◆ BRIEFING');
        curY += 15;
        this.elements.briefingText = this.scene.add.text(pad, curY, '', {
            fontFamily: mono, fontSize: '9px', color: '#aaaaaa',
            wordWrap: { width: textW }, lineSpacing: 2
        });
        this.container.add(this.elements.briefingText);
        curY += 80;

        // ─── NETWORK INTEL section ──────────────────────
        this.elements.netLabel = this._addLabel(pad, curY, '◆ NETWORK INTEL');
        curY += 15;
        this.elements.networkText = this.scene.add.text(pad, curY, '', {
            fontFamily: mono, fontSize: '10px', color: '#00ccff',
            wordWrap: { width: textW }, lineSpacing: 2
        });
        this.container.add(this.elements.networkText);
        curY += 55;

        // ─── RISK ASSESSMENT ────────────────────────────
        this.elements.riskLabel = this._addLabel(pad, curY, '◆ RISK LEVEL');
        curY += 15;

        // Risk bar background
        this.elements.riskBarBg = this.scene.add.graphics();
        this.elements.riskBarBg.fillStyle(0x333333, 1);
        this.elements.riskBarBg.fillRect(pad, curY, textW, 10);
        this.container.add(this.elements.riskBarBg);

        this.elements.riskBarFill = this.scene.add.graphics();
        this.container.add(this.elements.riskBarFill);

        this.elements.riskText = this.scene.add.text(this.w - pad, curY - 1, '', {
            fontFamily: mono, fontSize: '9px', color: '#ff8800'
        }).setOrigin(1, 0);
        this.container.add(this.elements.riskText);
        curY += 22;

        // ─── PROGRESS ───────────────────────────────────
        this.elements.progLabel = this._addLabel(pad, curY, '◆ PROGRESS');
        curY += 15;

        this.elements.progBarBg = this.scene.add.graphics();
        this.elements.progBarBg.fillStyle(0x333333, 1);
        this.elements.progBarBg.fillRect(pad, curY, textW, 10);
        this.container.add(this.elements.progBarBg);

        this.elements.progBarFill = this.scene.add.graphics();
        this.container.add(this.elements.progBarFill);

        this.elements.progText = this.scene.add.text(this.w - pad, curY - 1, '', {
            fontFamily: mono, fontSize: '9px', color: '#00ff00'
        }).setOrigin(1, 0);
        this.container.add(this.elements.progText);
        curY += 22;

        // ─── CURRENT OBJECTIVE (hint) ───────────────────
        this.elements.hintLabel = this._addLabel(pad, curY, '◆ CURRENT STEP');
        curY += 15;
        this.elements.hintText = this.scene.add.text(pad, curY, '', {
            fontFamily: mono, fontSize: '10px', color: '#00ffcc',
            wordWrap: { width: textW }, lineSpacing: 2
        });
        this.container.add(this.elements.hintText);
        curY += 35;

        // ─── REWARD ─────────────────────────────────────
        this.elements.rewardLabel = this._addLabel(pad, curY, '◆ PAYOUT');
        curY += 15;
        this.elements.rewardText = this.scene.add.text(pad, curY, '', {
            fontFamily: mono, fontSize: '12px', color: '#00ff00',
            fontStyle: 'bold'
        });
        this.container.add(this.elements.rewardText);

        // ─── Idle state text ────────────────────────────
        this.elements.idleText = this.scene.add.text(this.w / 2, this.h / 2, 'NO ACTIVE\nCONTRACT\n\nAccept a mission\nfrom DarkNet', {
            fontFamily: mono, fontSize: '11px', color: '#444444',
            align: 'center', lineSpacing: 4
        }).setOrigin(0.5);
        this.container.add(this.elements.idleText);
    }

    _addLabel(x, y, text) {
        const label = this.scene.add.text(x, y, text, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '9px',
            color: '#006600',
            fontStyle: 'bold'
        });
        this.container.add(label);
        return label;
    }

    update(questStatus) {
        if (!questStatus.activeQuest) {
            this._showIdle();
            return;
        }

        this._hideIdle();

        const quest = questStatus.activeQuest;
        const targets = questStatus.targets || {};
        const npc = questStatus.npc || { handle: 'Unknown', themeColor: '#00ff00' };
        const step = questStatus.currentStep || null;
        const progress = questStatus.progress || { done: 0, total: 1 };

        // Classification based on difficulty
        const diffLabels = {
            1: 'LOW', 2: 'LOW', 3: 'MODERATE',
            4: 'HIGH', 5: 'HIGH', 6: 'CRITICAL',
            7: 'TOP SECRET', 8: 'LEGENDARY'
        };
        const diffColors = {
            1: '#888888', 2: '#888888', 3: '#ffff00',
            4: '#ff8800', 5: '#ff8800', 6: '#ff4444',
            7: '#ff0000', 8: '#ff00ff'
        };
        const diff = quest.difficulty || 1;
        this.elements.classification.setText(diffLabels[diff] || 'UNKNOWN');
        this.elements.classification.setColor(diffColors[diff] || '#888888');

        // Handler
        this.elements.handlerName.setText(npc.handle.toUpperCase());
        this.elements.handlerName.setColor(npc.themeColor || '#ffffff');
        this.elements.handlerRole.setText(npc.role || 'Unknown');

        this._loadAndDisplayAvatar(npc);

        // Objective
        this.elements.objectiveName.setText(quest.name);

        // Briefing – truncate if too long for panel
        const briefing = quest.briefing || 'No briefing available.';
        const maxBriefLen = 180;
        const displayBrief = briefing.length > maxBriefLen
            ? briefing.substring(0, maxBriefLen) + '...'
            : briefing;
        this.elements.briefingText.setText(displayBrief);

        // Network Intel – show hints from quest data
        let netInfo = '';
        if (quest.networkEnv) {
            netInfo += `ENV: ${quest.networkEnv.toUpperCase()}\n`;
        }
        if (quest.targetHint) {
            netInfo += `SVC: ${quest.targetHint.vulnService || '???'}\n`;
            netInfo += `PORT: ${quest.targetHint.vulnPort || '???'}`;
        }
        if (targets.subnetCIDR) {
            netInfo += `\nNET: ${targets.subnetCIDR}`;
        }
        this.elements.networkText.setText(netInfo || 'Gathering intel...');

        // Risk bar
        const riskPct = Math.min(1, (quest.detectionRisk || 0) / 100);
        this._drawRiskBar(riskPct);
        this.elements.riskText.setText(`${quest.detectionRisk || 0}%`);

        // Progress bar
        const progPct = progress.total > 0 ? progress.done / progress.total : 0;
        this._drawProgressBar(progPct);
        this.elements.progText.setText(`${progress.done}/${progress.total}`);

        // Current step hint (description only, NOT the command!)
        if (step) {
            this.elements.hintText.setText(`→ ${step.description}`);
        } else {
            this.elements.hintText.setText('Awaiting orders...');
        }

        // Reward
        this.elements.rewardText.setText(`💰 ${quest.reward} CR`);

        // We no longer fade in locally; side-sliding layout toggle handles it.
    }

    _drawRiskBar(pct) {
        const pad = 8;
        const barW = this.w - pad * 2;
        const riskBarY = this.elements.riskBarBg.y; // relative within container

        this.elements.riskBarFill.clear();
        const color = pct < 0.3 ? 0x00ff00 : pct < 0.6 ? 0xffff00 : 0xff4444;
        this.elements.riskBarFill.fillStyle(color, 0.8);
        // Get position from the bg graphics – we stored it at the same coords
        const bgBounds = this.elements.riskBarBg;
        // Since both are in same container, use same coords
        this.elements.riskBarFill.fillRect(pad, this._getRiskBarY(), barW * pct, 10);
    }

    _drawProgressBar(pct) {
        const pad = 8;
        const barW = this.w - pad * 2;

        this.elements.progBarFill.clear();
        this.elements.progBarFill.fillStyle(0x00ff00, 0.8);
        this.elements.progBarFill.fillRect(pad, this._getProgBarY(), barW * pct, 10);
    }

    _getRiskBarY() {
        // Calculate from label positions
        return this.elements.riskLabel.y + 15;
    }

    _getProgBarY() {
        return this.elements.progLabel.y + 15;
    }

    _showIdle() {
        // Hide all quest-related elements, show idle text
        const hideKeys = [
            'handlerLabel', 'handlerName', 'objLabel', 'objectiveName',
            'briefLabel', 'briefingText', 'netLabel', 'networkText',
            'riskLabel', 'riskBarBg', 'riskBarFill', 'riskText',
            'progLabel', 'progBarBg', 'progBarFill', 'progText',
            'hintLabel', 'hintText', 'rewardLabel', 'rewardText',
            'classification'
        ];
        hideKeys.forEach(k => {
            if (this.elements[k]) this.elements[k].setVisible(false);
        });
        if (this.elements.idleText) this.elements.idleText.setVisible(true);
    }

    _hideIdle() {
        if (this.elements.idleText) this.elements.idleText.setVisible(false);
        const showKeys = [
            'handlerLabel', 'handlerName', 'handlerRole', 'objLabel', 'objectiveName',
            'briefLabel', 'briefingText', 'netLabel', 'networkText',
            'riskLabel', 'riskBarBg', 'riskBarFill', 'riskText',
            'progLabel', 'progBarBg', 'progBarFill', 'progText',
            'hintLabel', 'hintText', 'rewardLabel', 'rewardText',
            'classification'
        ];
        showKeys.forEach(k => {
            if (this.elements[k]) this.elements[k].setVisible(true);
        });
        this.avatarContainer.setVisible(true);
    }

    _loadAndDisplayAvatar(npc) {
        this.avatarContainer.removeAll(true);
        if (!npc.avatarSvg) return;

        // Create an HTML Image from SVG string, map to Phaser Texture at runtime
        const texKey = 'npc_avatar_' + npc.handle;

        if (this.scene.textures.exists(texKey)) {
            const img = this.scene.add.image(0, 0, texKey).setOrigin(0, 0).setDisplaySize(40, 40);
            this.avatarContainer.add(img);
        } else {
            // Encode the raw SVG to base64 Data URI
            const encoded = btoa(unescape(encodeURIComponent(npc.avatarSvg)));
            const dataUri = 'data:image/svg+xml;base64,' + encoded;

            this.scene.load.svg(texKey, dataUri, { width: 100, height: 100 });
            this.scene.load.once(`filecomplete-svg-${texKey}`, () => {
                if (!this.scene || !this.scene.textures) return; // Scene might have changed
                const img = this.scene.add.image(0, 0, texKey).setOrigin(0, 0).setDisplaySize(40, 40);
                // Clear any old avatar and add new one
                this.avatarContainer.removeAll(true);
                this.avatarContainer.add(img);
            });
            this.scene.load.start(); // Start dynamic load
        }
    }
}
