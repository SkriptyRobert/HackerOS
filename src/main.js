import BootScene from './scenes/BootScene.js';
import DesktopScene from './scenes/DesktopScene.js';
import TerminalScene from './scenes/TerminalScene.js';
import MissionScene from './scenes/MissionScene.js';
import UpgradeScene from './scenes/UpgradeScene.js';
import EconomySystem from './systems/EconomySystem.js';
import ReputationSystem from './systems/ReputationSystem.js';
import MissionSystem from './systems/MissionSystem.js';
import UpgradeSystem from './systems/UpgradeSystem.js';
import ToolSystem from './systems/ToolSystem.js';
import QuestTracker from './systems/QuestTracker.js';
import DefenseSystem from './systems/DefenseSystem.js';

// ─── Shared Event Emitter ───────────────────────────────────────
const emitter = new Phaser.Events.EventEmitter();

// ─── Core Systems ───────────────────────────────────────────────
const economy = new EconomySystem(emitter);
const reputation = new ReputationSystem(emitter);
const missions = new MissionSystem(emitter);
const upgrades = new UpgradeSystem(emitter);
const tools = new ToolSystem(emitter);
const questTracker = new QuestTracker(emitter);
const defense = new DefenseSystem(emitter);

// ─── Save / Load ────────────────────────────────────────────────
const SAVE_KEY = 'hackeros-save-v2';

function saveGame() {
    try {
        const data = {
            economy: economy.serialize(),
            reputation: reputation.serialize(),
            missions: missions.serialize(),
            upgrades: upgrades.serialize(),
            tools: tools.serialize(),
            questTracker: questTracker.serialize(),
            defense: defense.serialize(),
            savedAt: Date.now()
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Save failed:', e);
    }
}

function loadGame() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw);
        economy.deserialize(data.economy);
        reputation.deserialize(data.reputation);
        missions.deserialize(data.missions);
        upgrades.deserialize(data.upgrades);
        if (data.tools) tools.deserialize(data.tools);
        if (data.questTracker) questTracker.deserialize(data.questTracker);
        if (data.defense) defense.deserialize(data.defense);
        console.log('[HackerOS v2] Save loaded successfully');
        return true;
    } catch (e) {
        console.warn('Load failed:', e);
        return false;
    }
}

// Attempt to load existing save
loadGame();

// ─── Phaser Game Config ─────────────────────────────────────────
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: document.body,
    backgroundColor: '#0a0a0a',
    scene: [BootScene, DesktopScene, TerminalScene, MissionScene, UpgradeScene],
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },
    input: {
        keyboard: true
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);

// ─── Register systems on the game registry ──────────────────────
game.registry.set('systems', {
    economy,
    reputation,
    missions,
    upgrades,
    tools,
    questTracker,
    defense,
    emitter
});

game.registry.set('saveManager', saveGame);

// ─── Background Music Loop ─────────────────────────────────────
let bgMusicStarted = false;

function startBGMusic() {
    if (bgMusicStarted) return;
    bgMusicStarted = true;

    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        function createDrone(freq, volume, type) {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();

            osc.type = type;
            osc.frequency.value = freq;

            filter.type = 'lowpass';
            filter.frequency.value = 400;
            filter.Q.value = 2;

            gain.gain.value = volume;

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();

            // Subtle frequency modulation
            const lfo = audioCtx.createOscillator();
            const lfoGain = audioCtx.createGain();
            lfo.frequency.value = 0.1;
            lfoGain.gain.value = 2;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();

            return { osc, gain, filter, lfo, lfoGain };
        }

        // Dark ambient drone
        createDrone(55, 0.03, 'sawtooth');
        createDrone(82.5, 0.02, 'sine');
        createDrone(110, 0.015, 'triangle');

        console.log('[HackerOS] Background music started');
    } catch (e) {
        console.warn('Background music failed:', e);
    }
}

// Start music on first user interaction
document.addEventListener('pointerdown', startBGMusic, { once: true });
document.addEventListener('keydown', startBGMusic, { once: true });
